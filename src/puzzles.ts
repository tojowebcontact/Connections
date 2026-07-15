import { Puzzle } from './types';

export const PUZZLES: Puzzle[] = [
  // ================= CHAPTER 1 : Les Fondations =================
  {
    id: 1,
    chapterId: 1,
    levelId: 1,
    title: "Initiation aux mots",
    cats: [
      {
        name: "Fruits rouges",
        difficulty: "easy",
        color: "#EF4444", // Rich red
        text: "#FFFFFF",
        border: "#B91C1C",
        words: ["Fraise", "Cerise", "Framboise", "Groseille"]
      },
      {
        name: "Capitales européennes",
        difficulty: "medium",
        color: "#3B82F6", // Royal blue
        text: "#FFFFFF",
        border: "#1D4ED8",
        words: ["Paris", "Berlin", "Madrid", "Rome"]
      },
      {
        name: "Sports d'hiver",
        difficulty: "hard",
        color: "#10B981", // Deep emerald
        text: "#FFFFFF",
        border: "#047857",
        words: ["Ski", "Luge", "Patinage", "Biathlon"]
      },
      {
        name: "Mots finissant par '-eau'",
        difficulty: "tricky",
        color: "#8B5CF6", // Royal purple
        text: "#FFFFFF",
        border: "#6D28D9",
        words: ["Manteau", "Rideau", "Gâteau", "Chameau"]
      }
    ],
    definitions: {
      "Fraise": "Fruit rouge d'été sucré et parfumé.",
      "Cerise": "Petit fruit rouge charnu à noyau.",
      "Framboise": "Fruit rouge composé de petites perles juteuses.",
      "Groseille": "Petite baie rouge acidulée en grappe.",
      "Paris": "La capitale et plus grande ville de France.",
      "Berlin": "Capitale de l'Allemagne, chargée d'histoire.",
      "Madrid": "Capitale ensoleillée et vibrante de l'Espagne.",
      "Rome": "Capitale de l'Italie aux vestiges antiques.",
      "Ski": "Patin de bois pour glisser sur la neige.",
      "Luge": "Traîneau étroit pour dévaler des pistes enneigées.",
      "Patinage": "Action de glisser sur la glace en patins.",
      "Biathlon": "Épreuve olympique combinant ski de fond et tir.",
      "Manteau": "Vêtement de dessus chaud à manches longues qu'on porte en hiver.",
      "Rideau": "Pièce de tissu suspendue pour masquer une fenêtre.",
      "Gâteau": "Pâtisserie sucrée cuite au four pour les fêtes.",
      "Chameau": "Grand mammifère du désert à deux bosses."
    }
  },
  {
    id: 2,
    chapterId: 1,
    levelId: 2,
    title: "Le terroir de chez nous",
    cats: [
      {
        name: "Fromages AOP français",
        difficulty: "easy",
        color: "#F59E0B", // Saffron amber
        text: "#FFFFFF",
        border: "#D97706",
        words: ["Camembert", "Roquefort", "Brie", "Comté"]
      },
      {
        name: "Nuances de bleu",
        difficulty: "medium",
        color: "#2563EB", // Rich blue
        text: "#FFFFFF",
        border: "#1E40AF",
        words: ["Cobalt", "Indigo", "Cyan", "Azur"]
      },
      {
        name: "Monuments parisiens",
        difficulty: "hard",
        color: "#059669", // Vibrant green
        text: "#FFFFFF",
        border: "#065F46",
        words: ["Louvre", "Panthéon", "Opéra", "Eiffel"]
      },
      {
        name: "Verbes du 1er groupe",
        difficulty: "tricky",
        color: "#EC4899", // Deep pink
        text: "#FFFFFF",
        border: "#BE185D",
        words: ["Chanter", "Danser", "Manger", "Parler"]
      }
    ],
    definitions: {
      "Camembert": "Célèbre fromage normand à pâte molle.",
      "Roquefort": "Fromage bleu persillé au lait de brebis.",
      "Brie": "Fromage fondant à croûte fleurie blanche.",
      "Comté": "Fromage de montagne au lait cru pressé.",
      "Cobalt": "Bleu profond tirant sur le violet.",
      "Indigo": "Teinte sombre de bleu entre violet et marine.",
      "Cyan": "Bleu clair légèrement verdâtre du modèle quadrichromique.",
      "Azur": "Bleu intense évoquant le ciel limpide.",
      "Louvre": "Ancien palais royal devenu plus grand musée du monde.",
      "Panthéon": "Monument parisien honorant les grands personnages.",
      "Opéra": "Bâtiment artistique de Garnier dédié au chant de scène.",
      "Eiffel": "Célèbre tour de fer emblématique de Paris.",
      "Chanter": "Produire des sons mélodieux avec sa voix.",
      "Danser": "Bouger son corps en rythme sur de la musique.",
      "Manger": "Avaler des aliments pour se nourrir.",
      "Parler": "Exprimer sa pensée par la parole sonore."
    }
  },
  {
    id: 3,
    chapterId: 1,
    levelId: 3,
    title: "Arts & Secrets",
    cats: [
      {
        name: "Instruments à cordes",
        difficulty: "easy",
        color: "#D97706", // Gold bronze
        text: "#FFFFFF",
        border: "#92400E",
        words: ["Violon", "Harpe", "Guitare", "Mandoline"]
      },
      {
        name: "Animaux nocturnes",
        difficulty: "medium",
        color: "#84CC16", // Lime green
        text: "#FFFFFF",
        border: "#4D7C0F",
        words: ["Chouette", "Hérisson", "Renard", "Chauve-souris"]
      },
      {
        name: "Philosophes grecs",
        difficulty: "hard",
        color: "#06B6D4", // Rich turquoise
        text: "#FFFFFF",
        border: "#0891B2",
        words: ["Socrate", "Platon", "Aristote", "Diogène"]
      },
      {
        name: "Choses que l'on plie",
        difficulty: "tricky",
        color: "#A21CAF", // Strong magenta
        text: "#FFFFFF",
        border: "#701A75",
        words: ["Origami", "Carte", "Serviette", "Parapluie"]
      }
    ],
    definitions: {
      "Violon": "Petit instrument à quatre cordes et archet.",
      "Harpe": "Grand instrument triangulaire à cordes pincées.",
      "Guitare": "Instrument populaire muni de six cordes vibrantes.",
      "Mandoline": "Instrument à cordes doublées d'origine italienne.",
      "Chouette": "Rapace nocturne sans aigrettes sur la tête.",
      "Hérisson": "Petit mammifère couvert de piquants protecteurs.",
      "Renard": "Canidé rusé au pelage roux et queue touffue.",
      "Chauve-souris": "Unique mammifère volant actif la nuit.",
      "Socrate": "Philosophe grec condamné à boire la ciguë.",
      "Platon": "Disciple de Socrate, fondateur de l'Académie.",
      "Aristote": "Grand penseur grec précepteur d'Alexandre le Grand.",
      "Diogène": "Philosophe cynique vivant dans un tonneau.",
      "Origami": "Art traditionnel japonais du pliage de papier.",
      "Carte": "Représentation géographique plane ou carton de jeu.",
      "Serviette": "Linge de table ou de bain pour s'essuyer.",
      "Parapluie": "Abri pliant en toile imperméable contre la pluie."
    }
  },
  {
    id: 4,
    chapterId: 1,
    levelId: 4,
    title: "Au fil de la cuisine",
    cats: [
      {
        name: "Ustensiles de cuisine",
        difficulty: "easy",
        color: "#F97316", // Warm orange
        text: "#FFFFFF",
        border: "#C2410C",
        words: ["Fouet", "Louche", "Économe", "Passoire"]
      },
      {
        name: "Ingrédients d'une crêpe",
        difficulty: "medium",
        color: "#6366F1", // Indigo
        text: "#FFFFFF",
        border: "#4338CA",
        words: ["Farine", "Œuf", "Lait", "Beurre"]
      },
      {
        name: "Transports individuels",
        difficulty: "hard",
        color: "#14B8A6", // Teal
        text: "#FFFFFF",
        border: "#0F766E",
        words: ["Vélo", "Trottinette", "Skateboard", "Monoroue"]
      },
      {
        name: "Objets faits d'or",
        difficulty: "tricky",
        color: "#BE185D", // Wine pink
        text: "#FFFFFF",
        border: "#831843",
        words: ["Bijou", "Lingot", "Couronne", "Médaille"]
      }
    ],
    definitions: {
      "Fouet": "Ustensile de cuisine pour battre ou mélanger.",
      "Louche": "Grande cuillère profonde pour servir la soupe.",
      "Économe": "Couteau spécial pour peler finement les légumes.",
      "Passoire": "Récipient perforé pour séparer les liquides du solide.",
      "Farine": "Poudre issue de la mouture du blé.",
      "Œuf": "Produit pondu par la poule, essentiel en pâtisserie.",
      "Lait": "Liquide blanc hautement nutritif produit par les mammifères.",
      "Beurre": "Matière grasse issue du barattage de la crème.",
      "Vélo": "Véhicule à deux roues propulsé par des pédales.",
      "Trottinette": "Planche à roulettes avec un guidon vertical.",
      "Skateboard": "Planche à quatre petites roues pour glisser.",
      "Monoroue": "Engin électrique gyroscopique à une seule roue centrale.",
      "Bijou": "Objet d'ornement précieux souvent en métal noble.",
      "Lingot": "Bloc métallique d’or ou d’argent brut.",
      "Couronne": "Coiffe royale incrustée de pierres précieuses.",
      "Médaille": "Décoration ronde décernée lors d'une réussite."
    }
  },
  {
    id: 5,
    chapterId: 1,
    levelId: 5,
    title: "Boss : Cap sur le ciel !",
    cats: [
      {
        name: "Phénomènes spatiaux célestes",
        difficulty: "easy",
        color: "#4F46E5", // Deep indigo
        text: "#FFFFFF",
        border: "#3730A3",
        words: ["Éclipse", "Étoile", "Comète", "Aurore"]
      },
      {
        name: "Instruments météorologiques",
        difficulty: "medium",
        color: "#0891B2", // Cool cyan
        text: "#FFFFFF",
        border: "#0E7490",
        words: ["Thermomètre", "Baromètre", "Anémomètre", "Pluviomètre"]
      },
      {
        name: "Mots avec double consonne identique",
        difficulty: "hard",
        color: "#EA580C", // Strong amber orange
        text: "#FFFFFF",
        border: "#C2410C",
        words: ["Balle", "Pomme", "Colle", "Terre"]
      },
      {
        name: "Éléments de l'océan",
        difficulty: "tricky",
        color: "#7C3AED", // Intense violet
        text: "#FFFFFF",
        border: "#5B21B6",
        words: ["Vague", "Écume", "Abysse", "Marée"]
      }
    ],
    definitions: {
      "Éclipse": "Occultation temporaire d'un astre par un autre.",
      "Étoile": "Astre brillant produisant sa propre lumière chaude.",
      "Comète": "Astre glacé chevelu gravitant autour du soleil.",
      "Aurore": "Lueur polaire colorée illuminant le ciel nocturne.",
      "Thermomètre": "Instrument mesurant précisément la température de l'air.",
      "Baromètre": "Ustensile scientifique mesurant la pression atmosphérique.",
      "Anémomètre": "Petit moulinet servant à mesurer la vitesse du vent.",
      "Pluviomètre": "Récipient enregistrant la hauteur d'eau tombée.",
      "Balle": "Petit objet sphérique utilisé pour les sports.",
      "Pomme": "Fruit rond d'automne du pommier.",
      "Colle": "Substance adhésive pour lier deux surfaces.",
      "Terre": "Notre planète ou matière meuble cultivable.",
      "Vague": "Onde d'eau soulevée par l'effet du vent.",
      "Écume": "Mousse blanche formée par le bouillonnement des vagues.",
      "Abysse": "Fonds marins extrêmement profonds et obscurs.",
      "Marée": "Mouvement oscillatoire périodique des eaux marines."
    }
  },

  // ================= CHAPTER 2 : Gastronomie & Délices =================
  {
    id: 6,
    chapterId: 2,
    levelId: 1,
    title: "Le salon de thé",
    cats: [
      {
        name: "Pâtisseries iconiques françaises",
        difficulty: "easy",
        color: "#EC4899",
        text: "#FFFFFF",
        border: "#BE185D",
        words: ["Éclair", "Macaron", "Tarte", "Mille-feuille"]
      },
      {
        name: "Fruits tropicaux sucrés",
        difficulty: "medium",
        color: "#EAB308",
        text: "#FFFFFF",
        border: "#A16207",
        words: ["Ananas", "Mangue", "Litchi", "Goyave"]
      },
      {
        name: "Parfums de glace classiques",
        difficulty: "hard",
        color: "#F97316",
        text: "#FFFFFF",
        border: "#C2410C",
        words: ["Vanille", "Chocolat", "Pistache", "Caramel"]
      },
      {
        name: "Filtres & Boissons chaudes",
        difficulty: "tricky",
        color: "#6B7280",
        text: "#FFFFFF",
        border: "#374151",
        words: ["Café", "Thé", "Tisane", "Infusion"]
      }
    ],
    definitions: {
      "Éclair": "Chou allongé fourré de crème au chocolat.",
      "Macaron": "Biscuit d'amande garni d'une ganache onctueuse.",
      "Tarte": "Pâte cuite garnie de fruits ou de crème.",
      "Mille-feuille": "Gâteau de feuilletage et crème pâtissière alternés.",
      "Ananas": "Gros fruit exotique surmonté de feuilles pointues.",
      "Mangue": "Fruit charnu parfumé à chair jaune-orangée savoureuse.",
      "Litchi": "Petit fruit blanc translucide sous coque rose.",
      "Goyave": "Fruit tropical à la chair rose et parfumée.",
      "Vanille": "Gousse aromatique d’orchidée très parfumée.",
      "Chocolat": "Pâte faite de fèves de cacao moulues.",
      "Pistache": "Petite amande verte de fruit sec.",
      "Caramel": "Sucre cuit ayant bruni et fondu doucement.",
      "Café": "Graine noire torréfiée pour boisson énergisante stimulante.",
      "Thé": "Feuille séchée infusée dans de l'eau chaude.",
      "Tisane": "Boisson bienfaisante obtenue par infusion de plantes.",
      "Infusion": "Extraction d'arômes dans un liquide très chaud."
    }
  },
  {
    id: 7,
    chapterId: 2,
    levelId: 2,
    title: "Le potager aromatique",
    cats: [
      {
        name: "Herbes fraîches aromatiques",
        difficulty: "easy",
        color: "#10B981",
        text: "#FFFFFF",
        border: "#047857",
        words: ["Basilic", "Menthe", "Romarin", "Thym"]
      },
      {
        name: "Épices moulues intenses",
        difficulty: "medium",
        color: "#EA580C",
        text: "#FFFFFF",
        border: "#9A3412",
        words: ["Cannelle", "Safran", "Curcuma", "Gingembre"]
      },
      {
        name: "Variétés de salades feuillues",
        difficulty: "hard",
        color: "#84CC16",
        text: "#FFFFFF",
        border: "#3F6212",
        words: ["Laitue", "Roquette", "Chicorée", "Mâche"]
      },
      {
        name: "Condiments indispensables de cuisine",
        difficulty: "tricky",
        color: "#92400E",
        text: "#FFFFFF",
        border: "#451A03",
        words: ["Vinaigre", "Sel", "Poivre", "Moutarde"]
      }
    ],
    definitions: {
      "Basilic": "Herbe odorante indispensable au pesto méditerranéen.",
      "Menthe": "Feuille fraîche très rafraîchissante pour tisanes ou mojitos.",
      "Romarin": "Arbrisseau aromatique aimant la garrigue ensoleillée.",
      "Thym": "Petite plante provençale séchée pour les grillades.",
      "Cannelle": "Écorce parfumée brune et douce d’un arbre tropical.",
      "Safran": "Pistil rouge d'un crocus, épice la plus chère.",
      "Curcuma": "Racine réduite en poudre jaune très vive colorante.",
      "Gingembre": "Rhizome piquant et rafraîchissant d'Asie.",
      "Laitue": "Grande salade verte commune aux feuilles tendres.",
      "Roquette": "Petite salade poivrée aux feuilles découpées.",
      "Chicorée": "Salade amère se consommant crue ou cuite.",
      "Mâche": "Salade d'hiver en petites rosettes douces.",
      "Vinaigre": "Vin oxydé acide servant pour les sauces salades.",
      "Sel": "Minéral salin exhausteur de goût par excellence.",
      "Poivre": "Graine noire piquante séchée en petits grains.",
      "Moutarde": "Graine broyée piquante formant une pâte jaune piquante."
    }
  },
  {
    id: 8,
    chapterId: 2,
    levelId: 3,
    title: "Le dressage de la table",
    cats: [
      {
        name: "Couverts de table",
        difficulty: "easy",
        color: "#6B7280",
        text: "#FFFFFF",
        border: "#374151",
        words: ["Fourchette", "Couteau", "Cuillère", "Baguettes"]
      },
      {
        name: "Récipients pour boire",
        difficulty: "medium",
        color: "#0EA5E9",
        text: "#FFFFFF",
        border: "#0369A1",
        words: ["Verre", "Tasse", "Bol", "Chope"]
      },
      {
        name: "Pains traditionnels français",
        difficulty: "hard",
        color: "#D97706",
        text: "#FFFFFF",
        border: "#78350F",
        words: ["Baguette", "Miche", "Brioche", "Faluche"]
      },
      {
        name: "Verbes de cuisson culinaire",
        difficulty: "tricky",
        color: "#DC2626",
        text: "#FFFFFF",
        border: "#7F1D1D",
        words: ["Émincer", "Mijoter", "Saisir", "Cuire"]
      }
    ],
    definitions: {
      "Fourchette": "Ustensile de table muni de dents pour piquer.",
      "Couteau": "Outil tranchant permettant de découper des aliments.",
      "Cuillère": "Ustensile creux pour prélever les aliments liquides.",
      "Baguettes": "Tiges de bois utilisées en Asie comme couverts.",
      "Verre": "Récipient transparent pour consommer des boissons fraîches.",
      "Tasse": "Petit contenant muni d'une anse pour le café.",
      "Bol": "Récipient rond et sans anses pour le déjeuner.",
      "Chope": "Grand verre robuste à bière muni d'une poignée.",
      "Baguette": "Pain long et croustillant fétiche des Français.",
      "Miche": "Gros pain rond rustique de garde.",
      "Brioche": "Pain doré moelleux enrichi en beurre et œufs.",
      "Faluche": "Pain blanc plat traditionnel du Nord de la France.",
      "Émincer": "Couper finement des herbes ou des oignons.",
      "Mijoter": "Cuire lentement et à petit feu un plat.",
      "Saisir": "Exposer à feu vif pour dorer rapidement.",
      "Cuire": "Rendre comestible en soumettant à la chaleur."
    }
  },
  {
    id: 9,
    chapterId: 2,
    levelId: 4,
    title: "Douceurs de l'enfance",
    cats: [
      {
        name: "Confiseries célèbres rétro",
        difficulty: "easy",
        color: "#EC4899",
        text: "#FFFFFF",
        border: "#BE185D",
        words: ["Chamallow", "Réglisse", "Dragibus", "Carambar"]
      },
      {
        name: "Biscuits du goûter scolaire",
        difficulty: "medium",
        color: "#F59E0B",
        text: "#FFFFFF",
        border: "#B45309",
        words: ["Sablé", "Sponge", "Madeleine", "Cookie"]
      },
      {
        name: "Fruits secs croquants",
        difficulty: "hard",
        color: "#10B981",
        text: "#FFFFFF",
        border: "#047857",
        words: ["Noisette", "Amande", "Cajou", "Noix"]
      },
      {
        name: "Aliments dits piquants",
        difficulty: "tricky",
        color: "#EF4444",
        text: "#FFFFFF",
        border: "#991B1B",
        words: ["Piment", "Radis", "Wasabi", "Raifort"]
      }
    ],
    definitions: {
      "Chamallow": "Guimauve rose ou blanche moelleuse et sucrée.",
      "Réglisse": "Confiserie noire aromatisée par la racine éponyme.",
      "Dragibus": "Petite bille colorée et fruitée adorée des enfants.",
      "Carambar": "Bâtonnet de caramel mou réputé pour ses blagues.",
      "Sablé": "Biscuit sablé friable pur beurre traditionnel français.",
      "Sponge": "Biscuit éponge moelleux pour le thé ou goûter.",
      "Madeleine": "Petit gâteau lorrain en forme de coquille bombée.",
      "Cookie": "Biscuit d'origine américaine parsemé de pépites de chocolat.",
      "Noisette": "Petit fruit à coque ligneuse marron comestible.",
      "Amande": "Graine oléagineuse blanche au goût très doux.",
      "Cajou": "Petite graine croquante en forme de croissant servie salée à l'apéritif.",
      "Noix": "Gros fruit sec à coque ridée en cerneaux.",
      "Piment": "Petit fruit rouge ou vert au piquant intense et brûlant.",
      "Radis": "Petite racine croquante à saveur légèrement piquante.",
      "Wasabi": "Pâte verte japonaise extrêmement forte et piquante.",
      "Raifort": "Racine blanche de caractère servant de condiment piquant."
    }
  },
  {
    id: 10,
    chapterId: 2,
    levelId: 5,
    title: "Boss : Double jeu gourmand",
    cats: [
      {
        name: "Argot populaire pour désigner l'argent",
        difficulty: "easy",
        color: "#3F6212",
        text: "#FFFFFF",
        border: "#172554",
        words: ["Oseille", "Blé", "Thune", "Brique"]
      },
      {
        name: "Champignons comestibles des bois",
        difficulty: "medium",
        color: "#D97706",
        text: "#FFFFFF",
        border: "#78350F",
        words: ["Cèpe", "Girole", "Truffe", "Morille"]
      },
      {
        name: "Noms d'animaux de la ferme",
        difficulty: "hard",
        color: "#84CC16",
        text: "#FFFFFF",
        border: "#3F6212",
        words: ["Cochon", "Mouton", "Vache", "Oison"]
      },
      {
        name: "Anciennes unités de monnaie",
        difficulty: "tricky",
        color: "#8B5CF6",
        text: "#FFFFFF",
        border: "#4C1D95",
        words: ["Franc", "Sou", "Écu", "Denier"]
      }
    ],
    definitions: {
      "Oseille": "Plante potagère acidulée ou argot pour argent.",
      "Blé": "Céréale pour pain ou argot signifiant l'argent.",
      "Thune": "Argot traditionnel très familier désignant la monnaie.",
      "Brique": "Matériau de mur ou argot pour grosse somme d'argent.",
      "Cèpe": "Excellent champignon de forêt au pied très charnu.",
      "Girole": "Champignon orangé des bois en forme d'entonnoir.",
      "Truffe": "Champignon souterrain extrêmement rare et luxueux.",
      "Morille": "Champignon alvéolé de printemps très recherché gastronomiquement.",
      "Cochon": "Animal d'élevage rose célèbre pour son groin.",
      "Mouton": "Ovin d'élevage apprécié pour sa laine bouclée.",
      "Vache": "Mammifère ruminant produisant le lait des fromages.",
      "Oison": "Petit de l'oie au duvet très soyeux.",
      "Franc": "Ancienne unité monétaire française fétiche pré-Euro.",
      "Sou": "Petite pièce de monnaie de faible valeur résiduelle.",
      "Écu": "Ancienne monnaie royale en argent ou en or.",
      "Denier": "Petite monnaie de cuivre du Moyen-Âge."
    }
  },

  // ================= CHAPTER 3 : Art, Jeux & Voyage =================
  {
    id: 11,
    chapterId: 3,
    levelId: 1,
    title: "L'atelier de l'artiste",
    cats: [
      {
        name: "Matériel du peintre sur toile",
        difficulty: "easy",
        color: "#EC4899",
        text: "#FFFFFF",
        border: "#9D174D",
        words: ["Pinceau", "Peinture", "Toile", "Chevalet"]
      },
      {
        name: "Courants d'histoire de l'art",
        difficulty: "medium",
        color: "#8B5CF6",
        text: "#FFFFFF",
        border: "#5B21B6",
        words: ["Cubisme", "Fauvisme", "Surréalisme", "Classicisme"]
      },
      {
        name: "Formes de géométrie de base",
        difficulty: "hard",
        color: "#10B981",
        text: "#FFFFFF",
        border: "#065F46",
        words: ["Carré", "Cercle", "Triangle", "Losange"]
      },
      {
        name: "Musées d'art de renommée mondiale",
        difficulty: "tricky",
        color: "#2563EB",
        text: "#FFFFFF",
        border: "#1E3A8A",
        words: ["Prado", "Uffizi", "Guggenheim", "Hermitage"]
      }
    ],
    definitions: {
      "Pinceau": "Instrument de poils assemblés servant à peindre.",
      "Peinture": "Preuve de couleur liquide appliquée avec virtuosité.",
      "Toile": "Tissu tendu servant de support pour l'artiste.",
      "Chevalet": "Support en bois trépied maintenant la toile verticale.",
      "Cubisme": "Mouvement artistique initié par Picasso et Braque.",
      "Fauvisme": "Courant pictural français aux couleurs vives et pures.",
      "Surréalisme": "Mouvement culturel exploitant le rêve et l'inconscient.",
      "Classicisme": "Style cherchant la rigueur, l'harmonie et l'ordre.",
      "Carré": "Forme plane à quatre côtés égaux perpendiculaires.",
      "Cercle": "Ligne courbe fermée dont tous les points sont equidistants.",
      "Triangle": "Polygone simple à trois sommets et côtés.",
      "Losange": "Parallélogramme possédant quatre côtés de même longueur.",
      "Prado": "Célèbre musée national d'œuvres picturales à Madrid.",
      "Uffizi": "Galerie de la Renaissance italienne située à Florence.",
      "Guggenheim": "Musée d'art résolument contemporain situé à Bilbao.",
      "Hermitage": "Gigantesque palais musée historique impérial à Saint-Pétersbourg."
    }
  },
  {
    id: 12,
    chapterId: 3,
    levelId: 2,
    title: "Le lever de rideau",
    cats: [
      {
        name: "Genres de films de cinéma",
        difficulty: "easy",
        color: "#EAB308",
        text: "#FFFFFF",
        border: "#854D0E",
        words: ["Drame", "Comédie", "Thriller", "Western"]
      },
      {
        name: "Métiers d'une production de spectacle",
        difficulty: "medium",
        color: "#06B6D4",
        text: "#FFFFFF",
        border: "#0891B2",
        words: ["Acteur", "Scénographe", "Maquilleur", "Réalisateur"]
      },
      {
        name: "Objets disposés sur une scène",
        difficulty: "hard",
        color: "#EF4444",
        text: "#FFFFFF",
        border: "#991B1B",
        words: ["Projecteur", "Décor", "Microphone", "Planche"]
      },
      {
        name: "Trophées artistiques de prestige",
        difficulty: "tricky",
        color: "#A21CAF",
        text: "#FFFFFF",
        border: "#701A75",
        words: ["César", "Oscar", "Molière", "Palme"]
      }
    ],
    definitions: {
      "Drame": "Film ou pièce traitant d'un sujet grave.",
      "Comédie": "Œuvre théâtrale ou filmique destinée à amuser.",
      "Thriller": "Film à fort suspense captivant et angoissant.",
      "Western": "Film d'action situé dans l'Ouest américain sauvage.",
      "Acteur": "Artiste interprétant un personnage devant la caméra.",
      "Scénographe": "Artiste concevant l'espace scénique et les décors.",
      "Maquilleur": "Technicien appliquant fards et prothèses sur scène.",
      "Réalisateur": "Maître d'œuvre supervisant la création d'un film.",
      "Projecteur": "Appareil projetant un faisceau de lumière intense.",
      "Décor": "Habillage spatial reconstituant le lieu de l'action.",
      "Microphone": "Appareil convertissant la voix humaine en signal électrique.",
      "Planche": "Morceau de bois plat composant la scène théâtrale.",
      "César": "Récompense suprême annuelle du cinéma d'art français.",
      "Oscar": "Trophée de prestige suprême du cinéma américain hollywoodien.",
      "Molière": "Trophée français saluant l'excellence du théâtre vivant.",
      "Palme": "Récompense légendaire décernée au Festival de Cannes."
    }
  },
  {
    id: 13,
    chapterId: 3,
    levelId: 3,
    title: "La table de jeu",
    cats: [
      {
        name: "Pièces essentielles du jeu d'échecs",
        difficulty: "easy",
        color: "#3B82F6",
        text: "#FFFFFF",
        border: "#1D4ED8",
        words: ["Roi", "Dame", "Cavalier", "Pion"]
      },
      {
        name: "Cartes représentées par des figures",
        difficulty: "medium",
        color: "#F43F5E",
        text: "#FFFFFF",
        border: "#9F1239",
        words: ["Valet", "Reine", "Joker", "As"]
      },
      {
        name: "Jeux de société très classiques",
        difficulty: "hard",
        color: "#F57C00",
        text: "#FFFFFF",
        border: "#E65100",
        words: ["Monopoly", "Scrabble", "Dames", "Ludo"]
      },
      {
        name: "Verbes rattachés aux actions de jeu",
        difficulty: "tricky",
        color: "#7E22CE",
        text: "#FFFFFF",
        border: "#5B21B6",
        words: ["Tricher", "Secouer", "Mélanger", "Parier"]
      }
    ],
    definitions: {
      "Roi": "Pièce principale d'échecs qu'il faut protéger absolument.",
      "Dame": "Pièce la plus mobile et puissante aux échecs.",
      "Cavalier": "Pièce franchissant les autres en forme de L.",
      "Pion": "Pièce d'échecs marchant d'une seule case avant.",
      "Valet": "Carte de jeu figurant un jeune serviteur d'armes.",
      "Reine": "Dame royale d'un jeu de cinquante-deux cartes.",
      "Joker": "Carte spéciale de jeu remplaçant n'importe quelle autre.",
      "As": "Carte de valeur maximale dans de nombreux jeux.",
      "Monopoly": "Jeu immobilier célèbre d'achat de propriétés foncières.",
      "Scrabble": "Jeu de plateau consistant à former des mots.",
      "Dames": "Jeu de pions noirs et blancs sur damier.",
      "Ludo": "Jeu de parcours classique avec dés et petits chevaux.",
      "Tricher": "Enfreindre les règles du jeu pour l'emporter sournoisement.",
      "Secouer": "Mouvement rapide pour jeter les dés à mélanger.",
      "Mélanger": "Battre les cartes avant d'entamer une donne.",
      "Parier": "Miser de l'argent sur l'issue d'un jeu."
    }
  },
  {
    id: 14,
    chapterId: 3,
    levelId: 4,
    title: "Le grand départ",
    cats: [
      {
        name: "Variétés d'engins volants",
        difficulty: "easy",
        color: "#06B6D4",
        text: "#FFFFFF",
        border: "#0891B2",
        words: ["Avion", "Hélicoptère", "Planeur", "Montgolfière"]
      },
      {
        name: "Moyens de transport en commun urbain",
        difficulty: "medium",
        color: "#10B981",
        text: "#FFFFFF",
        border: "#047857",
        words: ["Train", "Métro", "Tramway", "Autobus"]
      },
      {
        name: "Objets de bagagerie du voyageur",
        difficulty: "hard",
        color: "#D97706",
        text: "#FFFFFF",
        border: "#92400E",
        words: ["Valise", "Sac-à-dos", "Passeport", "Billet"]
      },
      {
        name: "Compagnies aériennes européennes",
        difficulty: "tricky",
        color: "#8B5CF6",
        text: "#FFFFFF",
        border: "#6D28D9",
        words: ["Lufthansa", "Emirates", "Ryanair", "Volotea"]
      }
    ],
    definitions: {
      "Avion": "Aéronef motorisé à voilure fixe transportant du monde.",
      "Hélicoptère": "Aéronef à rotors lui permettant de décoller verticalement.",
      "Planeur": "Appareil volant lourd sans moteur planant finement.",
      "Montgolfière": "Ballon gonflé d'air chaud s'élevant sereinement.",
      "Train": "Convoi ferroviaire circulant sur des rails métalliques.",
      "Métro": "Chemin de fer urbain souterrain très rapide.",
      "Tramway": "Rame circulant sur rails en pleine voirie.",
      "Autobus": "Grand véhicule routier de service public urbain.",
      "Valise": "Coffre portatif rectangulaire à poignée pour effets.",
      "Sac-à-dos": "Contenant de tissu à bretelles porté à l'arrière.",
      "Passeport": "Livret officiel indispensable pour franchir les frontières.",
      "Billet": "Titre officiel papier donnant droit de prendre place à bord d'un transport d'une ligne.",
      "Lufthansa": "Grande compagnie aérienne de pavillon allemand historique.",
      "Emirates": "Compagnie de luxe basée aux Émirats Arabes Unis.",
      "Ryanair": "Célèbre compagnie irlandaise à bas tarifs pionnière.",
      "Volotea": "Compagnie low-cost espagnole opérant des liaisons régionales."
    }
  },
  {
    id: 15,
    chapterId: 3,
    levelId: 5,
    title: "Boss : Labyrinthe Littéraire",
    cats: [
      {
        name: "Poétiques figures de style majeures",
        difficulty: "easy",
        color: "#DC2626",
        text: "#FFFFFF",
        border: "#7F1D1D",
        words: ["Métaphore", "Comparaison", "Allitération", "Hyperbole"]
      },
      {
        name: "Composants papier d'un livre",
        difficulty: "medium",
        color: "#FA5252",
        text: "#FFFFFF",
        border: "#C22525",
        words: ["Couverture", "Préface", "Chapitre", "Index"]
      },
      {
        name: "Marqueurs temporels du passé",
        difficulty: "hard",
        color: "#3730A3",
        text: "#FFFFFF",
        border: "#1E1B4B",
        words: ["Jadis", "Autrefois", "Naguère", "Hier"]
      },
      {
        name: "Types de formes de poèmes classiques",
        difficulty: "tricky",
        color: "#6D28D9",
        text: "#FFFFFF",
        border: "#4C1D95",
        words: ["Sonnet", "Haïku", "Ode", "Sestine"]
      }
    ],
    definitions: {
      "Métaphore": "Comparaison poétique imagée exempte de mot outil.",
      "Comparaison": "Mise en relation unissant deux termes liés.",
      "Allitération": "Répétition harmonieuse de consonnes identiques en poésie.",
      "Hyperbole": "Exagération stylistique marquée pour frapper l'esprit.",
      "Couverture": "Carton extérieur robuste enveloppant les feuilles imprimées.",
      "Préface": "Texte préliminaire d’introduction placé avant l’œuvre.",
      "Chapitre": "Division numérotée d'un texte ou roman littéraire.",
      "Index": "Liste ordonnée de termes clés placés en fin.",
      "Jadis": "Terme littéraire évoquant un temps très lointain réputé.",
      "Autrefois": "Dans un temps passé révolu éloigné de nous.",
      "Naguère": "Il y a peu de temps (couramment confondu).",
      "Hier": "Le jour ayant précédé directement aujourd'hui.",
      "Sonnet": "Poème codé de deux quatrains et deux tercets.",
      "Haïku": "Court poème japonais traditionnel d'exactement dix-sept syllabes.",
      "Ode": "Poème lyrique digne glorifiant un événement mémorable.",
      "Sestine": "Forme poétique médiévale complexe de six strophes."
    }
  },

  // ================= CHAPTER 4 : Sciences & Découvertes =================
  {
    id: 16,
    chapterId: 4,
    levelId: 1,
    title: "Voyage dans le néant",
    cats: [
      {
        name: "Planètes du système solaire",
        difficulty: "easy",
        color: "#3B82F6",
        text: "#FFFFFF",
        border: "#1D4ED8",
        words: ["Mars", "Jupiter", "Saturne", "Neptune"]
      },
      {
        name: "Constellations du ciel nocturne",
        difficulty: "medium",
        color: "#8B5CF6",
        text: "#FFFFFF",
        border: "#6D28D9",
        words: ["Ourse", "Orion", "Cassiopée", "Scorpion"]
      },
      {
        name: "Étoiles célèbres de notre galaxie",
        difficulty: "hard",
        color: "#06B6D4",
        text: "#FFFFFF",
        border: "#0891B2",
        words: ["Polaris", "Sirius", "Véga", "Bételgeuse"]
      },
      {
        name: "Phénomènes cosmiques nébuleux",
        difficulty: "tricky",
        color: "#EC4899",
        text: "#FFFFFF",
        border: "#BE185D",
        words: ["Nébuleuse", "Galaxie", "Supernova", "Pulsar"]
      }
    ],
    definitions: {
      "Mars": "La célèbre planète rouge désertique de métal.",
      "Jupiter": "La plus géante planète gazeuse du système solaire.",
      "Saturne": "Planète géante ceinte de spectaculaires anneaux rocheux.",
      "Neptune": "Planète gazeuse bleue très éloignée et glacée.",
      "Ourse": "Grande ou petite constellation repère du Nord céleste.",
      "Orion": "Constellation équatoriale repérable par sa ceinture d'alignement.",
      "Cassiopée": "Constellation en forme caractéristique de lettre W.",
      "Scorpion": "Grande constellation d'été repérable à sa queue.",
      "Polaris": "L'étoile polaire indiquant de façon fixe le Nord.",
      "Sirius": "L'étoile la plus brillante du ciel nocturne terrestre.",
      "Véga": "Étoile brillante bleue de l'ancienne constellation Lyre.",
      "Bételgeuse": "Supergéante rouge marquant l'épaule droite d'Orion.",
      "Nébuleuse": "Nuage interstellaire géant de gaz de poussière cosmique.",
      "Galaxie": "Gigantesque assemblage d'étoiles, gaz et matière sombre.",
      "Supernova": "Éclat spectaculaire d'une étoile massive en fin de vie qui explose.",
      "Pulsar": "Étoile à neutrons émettant un faisceau régulier."
    }
  },
  {
    id: 17,
    chapterId: 4,
    levelId: 2,
    title: "Le vivant et le code",
    cats: [
      {
        name: "Majeurs organes internes de l'Humain",
        difficulty: "easy",
        color: "#EF4444",
        text: "#FFFFFF",
        border: "#991B1B",
        words: ["Cœur", "Poumon", "Cerveau", "Estomac"]
      },
      {
        name: "Concepts fondamentaux de l'informatique",
        difficulty: "medium",
        color: "#10B981",
        text: "#FFFFFF",
        border: "#047857",
        words: ["Algorithme", "Donnée", "Réseau", "Code"]
      },
      {
        name: "Disciplines classiques de l'ingénierie",
        difficulty: "hard",
        color: "#D97706",
        text: "#FFFFFF",
        border: "#78350F",
        words: ["Mécanique", "Électrique", "Civil", "Chimique"]
      },
      {
        name: "Classification de dinosaures disparus",
        difficulty: "tricky",
        color: "#6D28D9",
        text: "#FFFFFF",
        border: "#4C1D95",
        words: ["T-Rex", "Tricératops", "Diplodocus", "Raptor"]
      }
    ],
    definitions: {
      "Cœur": "Muscle cardiaque propulsant vitalement tout le sang humain.",
      "Poumon": "Organe de la respiration intégrant l'apport d'oxygène.",
      "Cerveau": "Organe principal de la pensée et du système nerveux.",
      "Estomac": "Poche digestive dégradant chimiquement les repas avalés.",
      "Algorithme": "Suite logique ordonnée de calculs ou d’instructions.",
      "Donnée": "Valeur élémentaire brute traitée ou mémorisée informatiquement.",
      "Réseau": "Ensemble d'interconnexions reliant machines ou individus.",
      "Code": "Fichiers de programmation textuels exécutés par l'ordinateur.",
      "Mécanique": "Discipline traitant du mouvement, des forces statiques.",
      "Électrique": "Lié au transport d'électrons et circuits d'énergie.",
      "Civil": "Branche de l'architecture pour ouvrages d'infrastructures d'art.",
      "Chimique": "Traitant des réactions moléculaires et de la matière.",
      "T-Rex": "Féroce théropode carnivore géant du Crétacé supérieur.",
      "Tricératops": "Grand dinosaure herbivore muni de trois cornes solides.",
      "Diplodocus": "Dinosaures géants au cou et queue immensément longs.",
      "Raptor": "Prédateur agile et rapide muni de griffes acérées."
    }
  },
  {
    id: 18,
    chapterId: 4,
    levelId: 3,
    title: "Atomes et Dimensions",
    cats: [
      {
        name: "Métaux précieux d'orfèvrerie",
        difficulty: "easy",
        color: "#EAB308",
        text: "#FFFFFF",
        border: "#854D0E",
        words: ["Or", "Argent", "Platine", "Cuivre"]
      },
      {
        name: "Les états classiques de la matière",
        difficulty: "medium",
        color: "#14B8A6",
        text: "#FFFFFF",
        border: "#0D9488",
        words: ["Solide", "Liquide", "Gazeux", "Plasma"]
      },
      {
        name: "Composants de l'atome ou particules",
        difficulty: "hard",
        color: "#EC4899",
        text: "#FFFFFF",
        border: "#9D174D",
        words: ["Proton", "Neutron", "Électron", "Quark"]
      },
      {
        name: "Unités de mesure fondamentales (SI)",
        difficulty: "tricky",
        color: "#6366F1",
        text: "#FFFFFF",
        border: "#4338CA",
        words: ["Mètre", "Seconde", "Ampère", "Kelvin"]
      }
    ],
    definitions: {
      "Or": "Métal précieux jaune inaltérable convoité depuis l'Antiquité.",
      "Argent": "Métal précieux d’éclat blanc utilisé comme monnaie.",
      "Platine": "Métal noble gris-blanc d’une rareté extrême commerciale.",
      "Cuivre": "Métal rougeâtre malléable excellent conducteur de courant.",
      "Solide": "État ferme conservant volume et forme propres définis.",
      "Liquide": "Fluide s'écoulant prenant la forme du contenant.",
      "Gazeux": "État hautement compressible remplissant tout volume disponible.",
      "Plasma": "Gaz ionisé chaud constituant principal des étoiles lumineuses.",
      "Proton": "Particule nucléaire lourde portant une charge électrique positive.",
      "Neutron": "Particule neutre du noyau sans aucune charge électrique.",
      "Électron": "Légère particule gravitant chargée négativement sous noyau.",
      "Quark": "Composant élémentaire microscopique des protons et neutrons atomiques.",
      "Mètre": "Unité de mesure de longueur internationale par convention.",
      "Seconde": "Unité internationale de temps liée aux oscillations de césium.",
      "Ampère": "Unité d’intensité du courant électrique parcourant un fil.",
      "Kelvin": "Unité absolue d’échelle thermodynamique de température scientifique."
    }
  },
  {
    id: 19,
    chapterId: 4,
    levelId: 4,
    title: "Faune & Flore sauvages",
    cats: [
      {
        name: "Mammifères de sauvegarde marins",
        difficulty: "easy",
        color: "#3B82F6",
        text: "#FFFFFF",
        border: "#1D4ED8",
        words: ["Dauphin", "Baleine", "Otarie", "Narval"]
      },
      {
        name: "Arbres résineux à aiguilles de forêt",
        difficulty: "medium",
        color: "#15803D",
        text: "#FFFFFF",
        border: "#166534",
        words: ["Pin", "Sapin", "Ceder", "Mélèze"]
      },
      {
        name: "Insectes communs volants nuisibles",
        difficulty: "hard",
        color: "#D97706",
        text: "#FFFFFF",
        border: "#78350F",
        words: ["Abeille", "Mouche", "Libellule", "Moustique"]
      },
      {
        name: "Rapaces diurnes voltigeurs",
        difficulty: "tricky",
        color: "#EC4899",
        text: "#FFFFFF",
        border: "#9D174D",
        words: ["Aigle", "Faucon", "Buse", "Milan"]
      }
    ],
    definitions: {
      "Dauphin": "Cétacé marin réputé pour son intelligence hors pair.",
      "Baleine": "Plus grand mammifère marin filtreur de krill planctonique.",
      "Otarie": "Mammifère marin amphibie muni de petites oreilles apparentes.",
      "Narval": "Grand cétacé de l'Arctique possédant une impressionnante dent torsadée.",
      "Pin": "Conifère résineux des pinèdes odorantes méridionales sèches.",
      "Sapin": "Arbre conifère fétiche phare des fêtes de Noël.",
      "Ceder": "Grand arbre majestueux réputé pour sa longévité exceptionnelle.",
      "Mélèze": "Unique conifère perdant ses aiguilles à chaque automne.",
      "Abeille": "Insecte pollinisateur indispensable fabriquant le miel fleuri.",
      "Mouche": "Diptère bourdonnant adepte de nourriture en décomposition.",
      "Libellule": "Insecte prédateur gracieux aux quatre ailes transparentes planes.",
      "Moustique": "Diptère femelle suceur de sang transmettant des virus.",
      "Aigle": "Grand rapace emblématique doté d’une acuité visuelle perçante.",
      "Faucon": "Petit rapace de chasse piquant à haute vitesse.",
      "Buse": "Rapace au cri flûté très fréquent sur poteaux.",
      "Milan": "Rapace planeur à queue fourchue très reconnaissable."
    }
  },
  {
    id: 20,
    chapterId: 4,
    levelId: 5,
    title: "Boss : Savants et Lumière !",
    cats: [
      {
        name: "Scientifiques inventeurs du 20e siècle",
        difficulty: "easy",
        color: "#4C1D95",
        text: "#FFFFFF",
        border: "#2E1065",
        words: ["Tesla", "Edison", "Curie", "Pasteur"]
      },
      {
        name: "Instruments d'optique pour agrandir",
        difficulty: "medium",
        color: "#0284C7",
        text: "#FFFFFF",
        border: "#0369A1",
        words: ["Lunette", "Loupe", "Télescope", "Microscope"]
      },
      {
        name: "Sciences sociales et littéraires",
        difficulty: "hard",
        color: "#0F766E",
        text: "#FFFFFF",
        border: "#115E59",
        words: ["Sociologie", "Psychologie", "Histoire", "Économie"]
      },
      {
        name: "Phénomènes physiques de la lumière",
        difficulty: "tricky",
        color: "#BE123C",
        text: "#FFFFFF",
        border: "#881337",
        words: ["Réfraction", "Réflexion", "Diffraction", "Dispersion"]
      }
    ],
    definitions: {
      "Tesla": "Pionnier du génie électrique et alternatif sans fil.",
      "Edison": "Inventeur prolifique américain fétiche de l'ampoule électrique.",
      "Curie": "Chercheuse polonaise lauréate de Nobel pour l'étude radioactive.",
      "Pasteur": "Biologiste découvreur salvateur du vaccin de la rage.",
      "Lunette": "Ustensile astronomique ou verres correcteurs de la vision.",
      "Loupe": "Lentille convexe simple grossissant les petits objets proches.",
      "Télescope": "Système de miroirs observant des galaxies infiniment lointaines.",
      "Microscope": "Instrument grossissant de minuscules structures invisibles à l’œil.",
      "Sociologie": "Étude des faits sociaux, comportements des groupes humains.",
      "Psychologie": "Science des mécanismes mentaux de l'esprit humain complexe.",
      "Histoire": "Récit méthodique d'événements du passé de l'humanité.",
      "Économie": "Science de la gestion des ressources et richesses.",
      "Réfraction": "Déviation lumineuse lors du changement de milieu transparent.",
      "Réflexion": "Renvoi de l'onde lumineuse arrivant sur miroir.",
      "Diffraction": "Comportement d'ondes contournant un obstacle très étroit.",
      "Dispersion": "Séparation des couleurs du spectre de lumière prismatique."
    }
  },

  // ================= CHAPTER 5 : L'Art des Mots =================
  {
    id: 21,
    chapterId: 5,
    levelId: 1,
    title: "Le sens des synonymes",
    cats: [
      {
        name: "Synonymes d'extrême épuisement",
        difficulty: "easy",
        color: "#991B1B",
        text: "#FFFFFF",
        border: "#7F1D1D",
        words: ["Épuisé", "Harassé", "Crevé", "Exténué"]
      },
      {
        name: "Qualificatifs désignant l'intelligence",
        difficulty: "medium",
        color: "#B45309",
        text: "#FFFFFF",
        border: "#78350F",
        words: ["Futé", "Malin", "Astucieux", "Ingénieux"]
      },
      {
        name: "Mots rimant drôlement en '-ette'",
        difficulty: "hard",
        color: "#0369A1",
        text: "#FFFFFF",
        border: "#075985",
        words: ["Tête", "Crête", "Bête", "Fête"]
      },
      {
        name: "Noms d'animaux d'expressions idiomatiques",
        difficulty: "tricky",
        color: "#6D28D9",
        text: "#FFFFFF",
        border: "#5B21B6",
        words: ["Bouc", "Canard", "Poule", "Loup"]
      }
    ],
    definitions: {
      "Épuisé": "Rendu totalement sans forces utilisables ou réserve.",
      "Harassé": "Extrêmement fatigué sous le poids d'un labeur.",
      "Crevé": "Terme familier très imagé désignant la grande fatigue.",
      "Exténué": "Fatigué à l'extrême suite d'un effort colossal.",
      "Futé": "Qui montre une vivacité d'esprit rusée pratique.",
      "Malin": "Spirituel et adroit parvenant à ses fins astucieusement.",
      "Astucieux": "Plein d'idées originales ingénieuses pour résoudre tout.",
      "Ingénieux": "Dôté d'un talent de conception habile et inventif.",
      "Tête": "Partie supérieure crânienne hébergeant nos sens principaux.",
      "Crête": "Excroissance rouge sur tête d'un coq gallinacée.",
      "Bête": "Animal sauvage ou adjectif caractérisant le manque d'esprit.",
      "Fête": "Réunion joyeuse célébrant dignement un grand événement joyeux.",
      "Bouc": "Caprin mâle d'expression émissaire jetant tout blâme.",
      "Canard": "Oiseau aquatique d'expression boîteuse ou de fausse nouvelle.",
      "Poule": "Femelle du coq d'expression mouillée désignant les peureux.",
      "Loup": "Canidé sauvage d'expression faim dévorante de repas."
    }
  },
  {
    id: 22,
    chapterId: 5,
    levelId: 2,
    title: "Verlan & Glisses",
    cats: [
      {
        name: "Mots familiers phares du verlan",
        difficulty: "easy",
        color: "#D946EF",
        text: "#FFFFFF",
        border: "#A21CAF",
        words: ["Meuf", "Keum", "Relou", "Teuf"]
      },
      {
        name: "Types d'embarcations de glisse aquatique",
        difficulty: "medium",
        color: "#0284C7",
        text: "#FFFFFF",
        border: "#0369A1",
        words: ["Barque", "Canoë", "Pirogue", "Radeau"]
      },
      {
        name: "Mots reprenant le drapeau français",
        difficulty: "hard",
        color: "#1E3A8A",
        text: "#FFFFFF",
        border: "#172554",
        words: ["Bleu", "Blanc", "Rouge", "Hexagone"]
      },
      {
        name: "Objets dotés d'une fermeture éclair",
        difficulty: "tricky",
        color: "#6B7280",
        text: "#FFFFFF",
        border: "#374151",
        words: ["Blouson", "Tente", "Sac", "Trousse"]
      }
    ],
    definitions: {
      "Meuf": "Terme de verlan courant désignant une femme.",
      "Keum": "Argot verlan désignant populairement un jeune homme.",
      "Relou": "Terme de verlan très fréquent caractérisant le lourd.",
      "Teuf": "Fête ou célébration nocturne festive animée en verlan.",
      "Barque": "Petite embarcation à rames classique des lacs fluviaux.",
      "Canoë": "Léger canot propulsé par une pagaie simple assis.",
      "Pirogue": "Embarcation longue et étroite creusée traditionnellement dans un tronc.",
      "Radeau": "Plateforme flottante de fortune assemblée de bois de dérive.",
      "Bleu": "Teinte du drapeau français évoquant la liberté républicaine.",
      "Blanc": "Couleur neutre du drapeau représentant la monarchie historique.",
      "Rouge": "Couleur républicaine de révolte du drapeau national français.",
      "Hexagone": "Terme géométrique désignant familièrement la carte de France.",
      "Blouson": "Veste courte chaude fermée par fermeture zippée moderne.",
      "Tente": "Abri de camping portable doté de tirettes extérieures.",
      "Sac": "Grand contenant d'effets à glissières de fermeture.",
      "Trousse": "Petite pochette zippée stockant stylos scolaires."
    }
  },
  {
    id: 23,
    chapterId: 5,
    levelId: 3,
    title: "Le mont de l'Olympe",
    cats: [
      {
        name: "Dieux souverains grecs de l'Olympe",
        difficulty: "easy",
        color: "#2563EB",
        text: "#FFFFFF",
        border: "#1D4ED8",
        words: ["Zeus", "Poséidon", "Hadès", "Hermès"]
      },
      {
        name: "Créatures surnaturelles mythologiques",
        difficulty: "medium",
        color: "#A21CAF",
        text: "#FFFFFF",
        border: "#701A75",
        words: ["Licorne", "Phénix", "Centaure", "Griffon"]
      },
      {
        name: "Armes et d'équipements antiques",
        difficulty: "hard",
        color: "#7C2D12",
        text: "#FFFFFF",
        border: "#431407",
        words: ["Épée", "Lance", "Bouclier", "Arc"]
      },
      {
        name: "Héros légendaires d'exploits antiques",
        difficulty: "tricky",
        color: "#0284C7",
        text: "#FFFFFF",
        border: "#075985",
        words: ["Achille", "Hercule", "Ulysse", "Persée"]
      }
    ],
    definitions: {
      "Zeus": "Maître suprême des dieux de la foudre céleste.",
      "Poséidon": "Dieu indompté des océans déchaînés brandissant un trident.",
      "Hadès": "Souverain du royaume souterrain des âmes défuntes enfouies.",
      "Hermès": "Messager ailé rapide des dieux protecteur des marchands.",
      "Licorne": "Cheval mythique orné d'une corne unique torsadée bénéfique.",
      "Phénix": "Oiseau fabuleux renaissant magnifiquement de ses propres cendres.",
      "Centaure": "Créature légendaire mi-homme mi-cheval armée de flèches.",
      "Griffon": "Créature chimérique royale alliant corps de lion et ailes d'aigle.",
      "Épée": "Arme blanche métallique à longue lame tranchante aiguë.",
      "Lance": "Arme de jet formée d'un long bois ferré.",
      "Bouclier": "Outil défensif servant à parer les attaques physiques.",
      "Arc": "Arme projetant des flèches par tension de corde.",
      "Achille": "Combattant troyen invulnérable sauf au talon droit mortel.",
      "Hercule": "Demi-dieu d'une force physique herculéenne aux douze travaux.",
      "Ulysse": "Guerrier grec de l’Odyssée astucieux égaré dix ans.",
      "Persée": "Vainqueur de la Méduse pétrifiante doté de sandales d'ailes."
    }
  },
  {
    id: 24,
    chapterId: 5,
    levelId: 4,
    title: "Le cycle des saisons",
    cats: [
      {
        name: "Phénomènes naturels de l'automne",
        difficulty: "easy",
        color: "#C2410C",
        text: "#FFFFFF",
        border: "#7C2D12",
        words: ["Feuille", "Brume", "Châtaigne", "Vendange"]
      },
      {
        name: "Belles fleurs colorées printanières",
        difficulty: "medium",
        color: "#EC4899",
        text: "#FFFFFF",
        border: "#9D174D",
        words: ["Tulipe", "Jonquille", "Lilas", "Pivoine"]
      },
      {
        name: "Plaisirs chauds des vacances d'été",
        difficulty: "hard",
        color: "#F59E0B",
        text: "#FFFFFF",
        border: "#B45309",
        words: ["Plage", "Soleil", "Glacière", "Piscine"]
      },
      {
        name: "Éléments froids du décor d'hiver",
        difficulty: "tricky",
        color: "#06B6D4",
        text: "#FFFFFF",
        border: "#0891B2",
        words: ["Givre", "Neige", "Flocon", "Cheminée"]
      }
    ],
    definitions: {
      "Feuille": "Organe vert végétal roussissant et tombant en automne.",
      "Brume": "Brouillard léger et humide matinal voilant les bois.",
      "Châtaigne": "Fruit d'automne marron enveloppé dans sa cupule piquante.",
      "Vendange": "Récolte automnale précieuse des raisins mûrs des vignes.",
      "Tulipe": "Fleur printanière en forme de coupe colorée vive.",
      "Jonquille": "Fleur jaune éclatante de fin d'hiver parfumée printanière.",
      "Lilas": "Grappes fleuries violettes embaumant les jardins de printemps.",
      "Pivoine": "Grosse fleur aux pétales serrés roses ou rouges princiers.",
      "Plage": "Étendue sableuse en bordure de mer de farniente.",
      "Soleil": "Étoile centrale source de chaleur et bronzage estival.",
      "Glacière": "Appareil réfrigérant portable conservant la boisson pique-nique.",
      "Piscine": "Bassin artificiel de baignade rafraîchissante des vacances d'été.",
      "Givre": "Dépôt d'aiguilles de glace cristallisant sur toute surface.",
      "Neige": "Précipitation blanche hivernale floconneuse recouvrant le sol.",
      "Flocon": "Petit agrégat de neige sculpté géométriquement par l'air.",
      "Cheminée": "Foyer intérieur réchauffant par flambées de bûches chaudes."
    }
  },
  {
    id: 25,
    chapterId: 5,
    levelId: 5,
    title: "Boss Final : Énigme Millénaire",
    cats: [
      {
        name: "Mots palindromes (se lisent dans les deux sens)",
        difficulty: "easy",
        color: "#881337", // extremely heavy crimson
        text: "#FFFFFF",
        border: "#4C0519",
        words: ["Ressasser", "Radar", "Kayak", "Ete"]
      },
      {
        name: "Mots français empruntés à la langue arabe",
        difficulty: "medium",
        color: "#7E22CE", // intense purple
        text: "#FFFFFF",
        border: "#4C1D95",
        words: ["Girafe", "Bougie", "Algèbre", "Magasin"]
      },
      {
        name: "Mots n'ayant qu'une seule voyelle",
        difficulty: "hard",
        color: "#1E3A8A", // dark royal blue
        text: "#FFFFFF",
        border: "#0F172A",
        words: ["Sport", "Strict", "Sprint", "Flash"]
      },
      {
        name: "Noms français d'un double sens fruitier / géographique",
        difficulty: "tricky",
        color: "#CA8A04", // mustard extreme gold
        text: "#FFFFFF",
        border: "#854D0E",
        words: ["Orange", "Bordeaux", "Champagne", "Pêche"]
      }
    ],
    definitions: {
      "Ressasser": "Recommencer inlassablement à ruminer les mêmes sombres pensées.",
      "Radar": "Dispositif d’échos d’ondes détecteurs ou boîtier routier répressif.",
      "Kayak": "Embarcation de chasse esquimaude à pagaie double assise.",
      "Ete": "Saison la plus ensoleillée ou verbe conjugué.",
      "Girafe": "Grand mammifère africain herbivore au long cou tacheté.",
      "Bougie": "Source de lumière de cire à mèche inflammable.",
      "Algèbre": "Branche des mathématiques manipulant des symboles d'équations.",
      "Magasin": "Lieu commercial d'exposition et de vente de marchandises.",
      "Sport": "Activité physique codée exigeant compétences d'habileté sérieuses.",
      "Strict": "D'une rigueur absolue inapplicable ou d'un respect minutieux.",
      "Sprint": "Course de vitesse maximale explosive sur très courte distance.",
      "Flash": "Brève émission lumineuse intense d'un appareil de photo.",
      "Orange": "Fruit d'agrumes juteux ou couleur incandescente ou ville.",
      "Bordeaux": "Vin de renommée mondiale de Nouvelle-Aquitaine ou couleur.",
      "Champagne": "Vin effervescent festif synonyme de célébration de prestige mondiale.",
      "Pêche": "Activité de capture aquatique sportive ou succulent fruit d'été."
    }
  }
];
