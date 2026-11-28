/* =====================================================
   MBOA BALLS - FICHIER A MODIFIER : TOUTE LA BOUTIQUE EST ICI
   Ne touchez qu'au texte entre guillemets "..." et aux nombres.
   ===================================================== */

const BOUTIQUE = {
  nom: "MBOA BALLS",
  edition: "Édition Officielle",
  slogan: "Toutes les balles, un seul site",
  accroche: "Équipez-vous pour tous vos sports. Livraison rapide à Yaoundé, Douala et partout au Cameroun. Paiement par Orange Money, MTN MoMo ou espèces à la livraison.",
  // Numéro WhatsApp : indicatif pays + numéro, SANS +, SANS espaces
  whatsapp: "237651308999",
  telephone: "+237 6 51 30 89 99",
  email: "contact@mboaballs.cm",
  adresse: "Bonapriso, Douala, Cameroun",
  horaires: "Lundi - Samedi : 8h - 19h",
  devise: "FCFA",
  livraisonGratuiteDes: 25000,   // livraison offerte à partir de ce montant
  fraisLivraison: 2000,          // sinon, frais de livraison
  delais: "24 h à Yaoundé · 48 h à Douala",
  retour: "Retour sous 7 jours"
};

/* Les 3 gammes, dans l'ordre du drapeau : Vert - Rouge - Jaune */
const GAMMES = [
  { code: "entree",  couleur: "vert",  nom: "Entrée",  sous: "Petit budget", pour: "Pour les élèves, les débutants et les matchs de quartier." },
  { code: "milieu",  couleur: "rouge", nom: "Milieu",  sous: "Bon rapport",  pour: "Pour les clubs amateurs et les entraînements réguliers." },
  { code: "premium", couleur: "jaune", nom: "Premium", sous: "Pro",          pour: "Les ballons officiels 2025/2026 utilisés en compétition." }
];

/* Les 8 sports. Chaque sport a 3 offres : Entrée, Milieu, Premium (dans cet ordre).
   ballon : foot, basket, hand, volley, tennis, rugby, golf, futsal (le dessin)
   lot    : 3 pour un lot de 3 balles
   stock  : true = En stock, false = Rupture */
const SPORTS = [
  { id: "football", nom: "Football", ballon: "foot", banniere: "Joue comme en Ligue des Champions", offres: [
    { nom: "MBOA Striker Classique", prix: 8000, stock: true, desc: "Pour le quartier et l'école. Solide sur tous les terrains." },
    { nom: "Adidas Champions League Replica 2025/26", prix: 15000, stock: true, desc: "Pour les clubs amateurs. Le look du ballon de la Ligue des Champions." },
    { nom: "Adidas Champions League Pro Officiel 2025/26", prix: 25000, stock: true, desc: "Le ballon officiel de la Ligue des Champions 2025-2026, pour jouer comme en finale." }
  ]},
  { id: "basket", nom: "Basket-ball", ballon: "basket", banniere: "Dribble, shoote, marque", offres: [
    { nom: "MBOA Dunk Street", prix: 7000, stock: true, desc: "Pour jouer dehors sans abîmer le ballon." },
    { nom: "Wilson NBA Replica / Molten BG3800", prix: 15000, stock: true, desc: "Pour l'entraînement en club, dedans comme dehors." },
    { nom: "Wilson NBA Officiel 2025 / Molten BG5000 EuroBasket 2025", prix: 28000, stock: true, desc: "Le ballon des finales : adhérence parfaite pour dribbler et shooter comme les pros." }
  ]},
  { id: "handball", nom: "Handball", ballon: "hand", banniere: "Prise parfaite, tir puissant", offres: [
    { nom: "MBOA Hand School", prix: 6500, stock: true, desc: "Pour apprendre à l'école, facile à prendre en main." },
    { nom: "Select Ultimate Replica EHF", prix: 12000, stock: true, desc: "Pour les clubs : bonne prise et tirs précis." },
    { nom: "Select Ultimate EHF Champions League 2025 Officiel", prix: 18000, stock: true, desc: "Le ballon officiel de la Ligue des Champions de handball, pour des tirs puissants." }
  ]},
  { id: "volley", nom: "Volley-ball", ballon: "volley", banniere: "Passe, smash, gagne", offres: [
    { nom: "MBOA Smash School", prix: 7000, stock: true, desc: "Léger et doux pour les débutants." },
    { nom: "Mikasa V300W", prix: 13000, stock: true, desc: "Pour l'entraînement régulier en club." },
    { nom: "Mikasa V200W Mondial 2025 Officiel", prix: 20000, stock: true, desc: "Le ballon officiel du Championnat du Monde 2025, stable en l'air pour des smashes précis." }
  ]},
  { id: "tennis", nom: "Tennis", ballon: "tennis", lot: 3, banniere: "Lot de 3 balles, toujours prêt", offres: [
    { nom: "MBOA Ace Débutant x3", prix: 4000, stock: true, desc: "Pour apprendre et taper la balle sans se ruiner." },
    { nom: "Wilson Championship x3", prix: 6500, stock: true, desc: "Pour les joueurs réguliers, sur tous les courts." },
    { nom: "Wilson US Open 2025 Officiel x3", prix: 9000, stock: true, desc: "Les balles officielles de l'US Open 2025, rebond rapide et régulier." }
  ]},
  { id: "rugby", nom: "Rugby", ballon: "rugby", banniere: "Force et précision", offres: [
    { nom: "MBOA Try School", prix: 9000, stock: true, desc: "Pour l'école et les premiers plaquages." },
    { nom: "Gilbert Replica Coupe du Monde", prix: 16000, stock: true, desc: "Pour les clubs : bonne prise, même sous la pluie." },
    { nom: "Gilbert Coupe du Monde 2025 Officiel", prix: 24000, stock: true, desc: "Le ballon officiel de la Coupe du Monde 2025, pour les longues passes et les transformations." }
  ]},
  { id: "golf", nom: "Golf", ballon: "golf", lot: 3, banniere: "Longue portée, contrôle parfait", offres: [
    { nom: "MBOA Eagle Débutant x3", prix: 5000, stock: true, desc: "Pour découvrir le golf au practice." },
    { nom: "Titleist TruFeel x3", prix: 10000, stock: true, desc: "Toucher doux et bonne distance." },
    { nom: "Titleist Pro V1 2025 x3", prix: 15000, stock: true, desc: "La balle la plus jouée au monde, longue portée et contrôle parfait sur le green." }
  ]},
  { id: "futsal", nom: "Futsal", ballon: "futsal", banniere: "Le sport des quartiers du Cameroun", offres: [
    { nom: "MBOA Futsal Quartier", prix: 6000, stock: true, desc: "Rebond réduit, parfait pour les petits terrains." },
    { nom: "Nike Maestro Futsal Replica", prix: 11000, stock: true, desc: "Pour les tournois de quartier et les clubs." },
    { nom: "Nike Maestro Futsal Pro 2025", prix: 16000, stock: true, desc: "Moins de rebond pour un contrôle parfait sur les petits terrains." }
  ]}
];
