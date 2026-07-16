import React, { useState, useEffect, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  HelpCircle,
  RefreshCw,
  X,
  Check,
  Trash2,
  Sparkles,
  Share2,
  ChevronRight,
  Star,
  Crown,
  Volume2,
  VolumeX,
  History,
  BookOpen,
  Calendar,
  Layers,
  Clock,
  Medal,
  Play,
  Flame,
  Music,
  ArrowRight,
  Info,
  Heart,
  Lock,
  LogIn,
  LogOut,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { PUZZLES } from './puzzles';
import { Puzzle, WordItem, GameHistoryState } from './types';

// Firebase authentication and firestore imports
import { auth, db, handleFirestoreError, OperationType } from './firebase';
import {
  onAuthStateChanged,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  signOut,
  signInWithPopup,
  GoogleAuthProvider,
  updateProfile as firebaseUpdateProfile,
} from 'firebase/auth';
import { doc, getDoc, setDoc } from 'firebase/firestore';

// Chapters config
const CHAPTERS = [
  {
    id: 1,
    name: 'Chapitre 1 : Les Fondations',
    description: 'Initiez-vous aux mécaniques subtiles de la langue française.',
    range: [1, 5],
  },
  {
    id: 2,
    name: 'Chapitre 2 : Délices & Terroir',
    description: 'Explorez la gastronomie, les herbes aromatiques et la culture française.',
    range: [6, 10],
  },
  {
    id: 3,
    name: 'Chapitre 3 : Art, Jeux & Voyage',
    description: "Volez d'arts visuels en théâtres et de gares ferroviaires en échiquiers.",
    range: [11, 15],
  },
  {
    id: 4,
    name: 'Chapitre 4 : Sciences & Cosmos',
    description: "Plongez dans l'étude des particules, constellations et sciences fondamentales.",
    range: [16, 20],
  },
  {
    id: 5,
    name: "Chapitre 5 : L'Art des Mots",
    description: 'Défiez le jargon ultime, les verlan, anagrammes et les doubles sens retors.',
    range: [21, 25],
  },
];

const normalizeText = (text: string): string => {
  return text
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '') // Remove accents
    .replace(/[^a-z0-9]/g, ' ') // Replace non-alphanumeric with spaces
    .trim()
    .replace(/\s+/g, ' '); // Collapse multiple spaces
};

const FORBIDDEN_GENERIC_KEYWORDS = new Set([
  'mot',
  'mots',
  'groupe',
  'groupes',
  'liste',
  'listes',
  'type',
  'types',
  'chose',
  'choses',
  'truc',
  'trucs',
  'item',
  'items',
  'categorie',
  'categories',
  'element',
  'elements',
  'ensemble',
  'ensembles',
  'truque',
  'truques',
  'machin',
  'machins',
  'objet',
  'objets',
  'nom',
  'noms',
  'verbe',
  'verbes',
  'terme',
  'termes',
  'genre',
  'genres',
]);

const getKeywordsForCategory = (categoryName: string): string[] => {
  const normalizedName = normalizeText(categoryName);
  const wordsInName = normalizedName.split(' ').filter((w) => w.length > 1);

  // Base keywords are the significant words of the category name
  const stopWords = [
    'de',
    'du',
    'des',
    'le',
    'la',
    'les',
    'un',
    'une',
    'en',
    'par',
    'pour',
    'dans',
    'sur',
    'avec',
    'sans',
    'sous',
    'et',
    'ou',
    'ce',
    'cet',
    'cette',
    'ces',
    'd',
    'l',
    'qu',
    'que',
    'qui',
    'par',
    'finit',
    'avec',
  ];
  const filteredWords = wordsInName.filter(
    (w) =>
      !stopWords.includes(w) &&
      !FORBIDDEN_GENERIC_KEYWORDS.has(w) &&
      !FORBIDDEN_GENERIC_KEYWORDS.has(cleanWordPlural(w)),
  );

  const keywordsSet = new Set<string>(filteredWords);

  // Add custom synonyms/replacements based on category words to enrich the accepted list
  filteredWords.forEach((word) => {
    const wordMappings: { [key: string]: string[] } = {
      fruits: ['fruit', 'baie', 'baies', 'manger', 'rouges', 'nourriture'],
      fruit: ['fruits', 'baie', 'baies', 'manger'],
      capitales: ['capitale', 'ville', 'villes', 'pays'],
      capitale: ['capitales', 'ville', 'villes', 'pays'],
      europeennes: ['europe', 'europeen', 'pays'],
      sports: ['sport', 'discipline', 'disciplines', 'physique'],
      sport: ['sports', 'discipline', 'disciplines'],
      fromages: ['fromage', 'aop', 'lait', 'manger', 'produit'],
      monuments: ['monument', 'lieu', 'lieux', 'visite', 'tourisme'],
      verbes: ['conjugaison', 'grammaire'],
      instruments: ['instrument', 'musique', 'musicaux', 'jouer', 'son'],
      instrument: ['instruments', 'musique', 'musicaux', 'jouer'],
      animaux: ['animal', 'bete', 'betes', 'faune', 'nature'],
      philosophes: ['philosophe', 'philosophie', 'penseurs', 'penseur', 'grece'],
      ustensiles: ['ustensile', 'cuisine', 'outils', 'outil', 'plat'],
      ingredients: ['ingredient', 'recette', 'plat', 'cuisine'],
      transports: ['transport', 'vehicule', 'vehicules', 'deplacement'],
      phenomenes: ['phenomene', 'espace', 'naturel', 'evenement'],
      patisseries: ['patisserie', 'gateau', 'gateaux', 'sucre', 'dessert', 'desserts'],
      glace: ['glaces', 'sorbet', 'parfums', 'froid'],
      boissons: ['boisson', 'boire', 'liquide', 'infusion', 'the', 'cafe'],
      herbes: ['herbe', 'plante', 'plantes', 'aromatique'],
      epices: ['epice', 'epicees', 'gout', 'cuisine'],
      salades: ['salade', 'legume', 'legumes', 'feuilles'],
      pains: ['pain', 'boulangerie', 'miche'],
      cuisson: ['cuire', 'cuisine', 'cuisinier'],
      confiseries: ['confiserie', 'bonbon', 'bonbons', 'sucre'],
      biscuits: ['biscuit', 'gateau', 'gateaux', 'gouter'],
      champignons: ['champignon', 'foret', 'bolets'],
      monnaie: ['monnaies', 'argent', 'sous', 'devise', 'devises', 'pieces', 'piece'],
      peintre: ['peintre', 'peinture', 'art', 'artiste'],
      peinture: ['peintre', 'peintures', 'art', 'artiste'],
      films: ['film', 'cinema', 'ecran', 'video'],
      cinema: ['films', 'film', 'ecran', 'video', 'salle'],
      spectacle: ['theatre', 'scene', 'representation'],
      scene: ['theatre', 'scene', 'plateau'],
      recompense: ['prix', 'trophee', 'trophees', 'recompenses', 'gagner'],
      jeux: ['loisir', 'partie', 'plateau'],
      cartes: ['carte', 'cartes'],
      bagagerie: ['bagage', 'bagages', 'valise', 'sac'],
      voyageur: ['voyage', 'voyager', 'vacances', 'trajet'],
      voyage: ['voyager', 'voyages', 'trajet', 'vacances'],
      figures: ['figure', 'style', 'poesie', 'littéraire'],
      livre: ['livres', 'lecture', 'lire', 'pages', 'page'],
      planetes: ['planete', 'planetes', 'espace', 'astronomie', 'systeme', 'solaire'],
      constellations: ['constellation', 'constellations', 'etoiles', 'ciel'],
      etoiles: ['etoile', 'etoiles', 'ciel', 'nuit'],
      organes: ['organe', 'organes', 'corps', 'anatomie'],
      informatique: ['ordinateur', 'code', 'programmation', 'technologie'],
      ingénierie: ['ingenieur', 'technique', 'science'],
      metaux: ['metal', 'matiere', 'or', 'argent'],
      atome: ['atome', 'atomes', 'matiere', 'particule', 'physique'],
      arbres: ['arbre', 'nature', 'foret', 'bois'],
      insectes: ['insecte', 'insectes', 'bete', 'betes', 'petite'],
      rapaces: ['oiseau', 'oiseaux', 'voler', 'volant'],
      scientifiques: ['scientific', 'science', 'savants', 'savant', 'chercheurs', 'chercheur'],
      musée: ['musee', 'exposition', 'galerie', 'art'],
      musées: ['musee', 'exposition', 'galerie', 'art'],
      langues: ['langue', 'parler', 'pays'],
      pays: ['nation', 'nations', 'etat', 'etats', 'monde'],
    };

    if (wordMappings[word]) {
      wordMappings[word].forEach((syn) => {
        if (
          !FORBIDDEN_GENERIC_KEYWORDS.has(syn) &&
          !FORBIDDEN_GENERIC_KEYWORDS.has(cleanWordPlural(syn))
        ) {
          keywordsSet.add(syn);
        }
      });
    }
  });

  // Category-specific handcrafted precise keywords for categories that contain generic terms
  if (normalizedName.includes('fruits rouges')) {
    ['fruits', 'rouges', 'baies', 'baie', 'framboise', 'cerise', 'fraise'].forEach((k) =>
      keywordsSet.add(k),
    );
  }
  if (
    normalizedName.includes('capitales europeennes') ||
    normalizedName.includes('capitales d europe')
  ) {
    ['capitales', 'europe', 'europeennes', 'villes', 'pays', 'europeen'].forEach((k) =>
      keywordsSet.add(k),
    );
  }
  if (
    normalizedName.includes('instruments de musique') ||
    normalizedName.includes('instruments a cordes') ||
    normalizedName.includes('instruments de cuisine')
  ) {
    ['instruments', 'musique', 'musicaux', 'jouer', 'instrument', 'cordes'].forEach((k) =>
      keywordsSet.add(k),
    );
  }
  if (normalizedName.includes('sports d hiver')) {
    ['sports', 'hiver', 'neige', 'glisse', 'ski', 'montagne'].forEach((k) => keywordsSet.add(k));
  }
  if (normalizedName.includes('verbes du 1er groupe')) {
    ['er', 'conjugaison', 'premier', 'temps', 'conjuguer', 'grammaire'].forEach((k) =>
      keywordsSet.add(k),
    );
  }
  if (
    normalizedName.includes('choses que l on plie') ||
    normalizedName.includes("choses que l'on plie")
  ) {
    ['plier', 'pliage', 'plie', 'pliables', 'pliante', 'pliant'].forEach((k) => keywordsSet.add(k));
  }
  if (
    normalizedName.includes('mots finissant par') ||
    normalizedName.includes('finissant par eau')
  ) {
    ['eau', 'terminent', 'finissent', 'suffixe', 'lettres'].forEach((k) => keywordsSet.add(k));
  }
  if (normalizedName.includes('double consonne')) {
    ['double', 'consonne', 'consonnes', 'identiques', 'doubles', 'lettre', 'redoublement'].forEach(
      (k) => keywordsSet.add(k),
    );
  }
  if (normalizedName.includes('elements de l ocean') || normalizedName.includes('ocean')) {
    ['mer', 'marin', 'marine', 'aquatique', 'plages', 'eau', 'fonds'].forEach((k) =>
      keywordsSet.add(k),
    );
  }
  if (normalizedName.includes('faits d or') || normalizedName.includes("faits d'or")) {
    ['or', 'metal', 'bijou', 'bijoux', 'precieux', 'doré', 'dorés', 'dorée'].forEach((k) =>
      keywordsSet.add(k),
    );
  }
  if (normalizedName.includes('dispose') && normalizedName.includes('scene')) {
    [
      'theatre',
      'scene',
      'plateau',
      'decor',
      'decors',
      'representation',
      'accessoire',
      'accessoires',
    ].forEach((k) => keywordsSet.add(k));
  }
  if (normalizedName.includes('bagagerie')) {
    [
      'voyage',
      'voyager',
      'bagage',
      'bagages',
      'valise',
      'valises',
      'sac',
      'sacs',
      'vacances',
    ].forEach((k) => keywordsSet.add(k));
  }
  if (normalizedName.includes('poemes classiques') || normalizedName.includes('forme de poeme')) {
    ['poeme', 'poemes', 'poésie', 'poesie', 'vers', 'strophe', 'strophes', 'rimes', 'rime'].forEach(
      (k) => keywordsSet.add(k),
    );
  }
  if (normalizedName.includes('rimant') && normalizedName.includes('ette')) {
    ['rime', 'rimes', 'ette', 'sonorite', 'son'].forEach((k) => keywordsSet.add(k));
  }
  if (normalizedName.includes('verlan')) {
    ['verlan', 'argot', 'metaphore', 'familier', 'inverse', 'envers', 'argotique'].forEach((k) =>
      keywordsSet.add(k),
    );
  }
  if (normalizedName.includes('embarcations de glisse')) {
    ['bateau', 'bateaux', 'glisse', 'eau', 'mer', 'surf', 'navigation', 'marine'].forEach((k) =>
      keywordsSet.add(k),
    );
  }
  if (normalizedName.includes('drapeau francais') || normalizedName.includes('drapeau français')) {
    ['drapeau', 'france', 'francais', 'bleu', 'blanc', 'rouge', 'patrie', 'tricolore'].forEach(
      (k) => keywordsSet.add(k),
    );
  }
  if (normalizedName.includes('fermeture eclair') || normalizedName.includes('fermeture éclair')) {
    ['fermeture', 'eclair', 'zip', 'zippé', 'vetement', 'sac', 'poche'].forEach((k) =>
      keywordsSet.add(k),
    );
  }
  if (normalizedName.includes('palindrome')) {
    [
      'palindrome',
      'palindromes',
      'sens',
      'lisent',
      'envers',
      'retour',
      'symetrique',
      'symetrie',
    ].forEach((k) => keywordsSet.add(k));
  }
  if (normalizedName.includes('arabe') || normalizedName.includes('empruntes')) {
    ['arabe', 'arabes', 'emprunt', 'emprunte', 'oriental', 'orientaux', 'arabique'].forEach((k) =>
      keywordsSet.add(k),
    );
  }
  if (normalizedName.includes('seule voyelle')) {
    ['voyelle', 'voyelles', 'lettre', 'unique', 'monovoyelle'].forEach((k) => keywordsSet.add(k));
  }

  return Array.from(keywordsSet)
    .map((k) => normalizeText(k))
    .filter(
      (k) =>
        k.length > 1 &&
        !stopWords.includes(k) &&
        !FORBIDDEN_GENERIC_KEYWORDS.has(k) &&
        !FORBIDDEN_GENERIC_KEYWORDS.has(cleanWordPlural(k)),
    );
};

const cleanWordPlural = (w: string): string => {
  if (w === 'pays') return w;
  if (w.length > 3) {
    if (w.endsWith('s') && !w.endsWith('ss') && !w.endsWith('is')) {
      return w.slice(0, -1);
    }
    if (w.endsWith('x') && !w.endsWith('ux')) {
      return w.slice(0, -1);
    }
    if (w.endsWith('aux')) {
      return w.slice(0, -3) + 'al';
    }
  }
  return w;
};

const validateChallengeAnswer = (playerAnswer: string, categoryName: string): boolean => {
  const normAnswer = normalizeText(playerAnswer);
  if (!normAnswer) return false;

  const stopWords = [
    'de',
    'du',
    'des',
    'le',
    'la',
    'les',
    'un',
    'une',
    'en',
    'par',
    'pour',
    'dans',
    'sur',
    'avec',
    'sans',
    'sous',
    'et',
    'ou',
    'ce',
    'cet',
    'cette',
    'ces',
    'd',
    'l',
    'qu',
    'que',
    'qui',
    'par',
    'finit',
    'avec',
  ];
  const answerWords = normAnswer
    .split(' ')
    .map((w) => cleanWordPlural(w))
    .filter((w) => w.length > 1 && !stopWords.includes(w) && !FORBIDDEN_GENERIC_KEYWORDS.has(w));

  if (answerWords.length === 0) {
    // Player entered only generic or stop words
    return false;
  }

  const keywords = getKeywordsForCategory(categoryName);

  return keywords.some((kw) => {
    const cleanKw = cleanWordPlural(kw);
    // Be careful with short keywords like "or" (gold) to prevent matching "ordinateur"
    const requiresExact = cleanKw.length <= 3;

    return answerWords.some((aw) => {
      const cleanAw = cleanWordPlural(aw);
      if (requiresExact) {
        return cleanAw === cleanKw;
      }
      return cleanAw === cleanKw || cleanAw.includes(cleanKw) || cleanKw.includes(cleanAw);
    });
  });
};

export default function App() {
  // --- Game Modes ---
  // 'campaign' | 'daily'
  const [gameMode, setGameMode] = useState<'campaign' | 'daily'>(() => {
    const savedMode = localStorage.getItem('connexions_game_mode');
    return (savedMode as 'campaign' | 'daily') || 'campaign';
  });

  // --- Auth & Profile State ---
  const [currentUser, setCurrentUser] = useState<any>(null);
  const [authLoading, setAuthLoading] = useState<boolean>(true);
  const [showAuthModal, setShowAuthModal] = useState<boolean>(false);

  // --- Auth Form Details ---
  const [authTab, setAuthTab] = useState<'login' | 'signup'>('login');
  const [authEmail, setAuthEmail] = useState<string>('');
  const [authPassword, setAuthPassword] = useState<string>('');
  const [authConfirmPassword, setAuthConfirmPassword] = useState<string>('');
  const [authDisplayName, setAuthDisplayName] = useState<string>('');
  const [authError, setAuthError] = useState<string | null>(null);
  const [authFormLoading, setAuthFormLoading] = useState<boolean>(false);

  // Default Guest Profile details (will load dynamically based on Auth/sessionStorage)
  const [profile, setProfile] = useState<{
    name: string;
    avatar: string;
    completedIds: number[];
    perfectGrids: number[];
    dailyStreak: number;
    lastPlayedDate: string;
    totalGamesPlayed: number;
    wins: number;
    attemptsDistribution: Record<number, number>;
    globalHearts: number;
    lastHeartLostAt: string | null;
    validatedStars: Record<number, number>;
    currentChapterId: number | null;
    currentChapterCompletedLevels: number[];
    currentChapterStars: Record<number, number>;
    selectedSkin: string;
  }>({
    name: 'Écrivain Invité',
    avatar: '🥐',
    completedIds: [],
    perfectGrids: [],
    dailyStreak: 0,
    lastPlayedDate: '',
    totalGamesPlayed: 0,
    wins: 0,
    attemptsDistribution: { 4: 0, 5: 0, 6: 0, 7: 0, 8: 0 },
    globalHearts: 3,
    lastHeartLostAt: null,
    validatedStars: {},
    currentChapterId: null,
    currentChapterCompletedLevels: [],
    currentChapterStars: {},
    selectedSkin: 'classic',
  });

  const [showProfile, setShowProfile] = useState<boolean>(false);

  const [isVipActive, setIsVipActive] = useState<boolean>(() => {
    return localStorage.getItem('connexions_vip_active') === 'true';
  });

  useEffect(() => {
    localStorage.setItem('connexions_vip_active', isVipActive ? 'true' : 'false');
  }, [isVipActive]);

  // Backward compatibility pointers
  const playerName = profile.name;
  const completedLevels = profile.completedIds;

  // --- Progression Heart Regeneration Logic ---
  const [timeTicker, setTimeTicker] = useState<number>(Date.now());
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeTicker(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const getRegenCountdown = () => {
    if (profile.globalHearts >= 3 || !profile.lastHeartLostAt) return '00:00';
    const now = timeTicker;
    const lostTime = new Date(profile.lastHeartLostAt).getTime();
    const elapsedSecs = (now - lostTime) / 1000;
    const remainingSecs = Math.max(0, 1800 - (elapsedSecs % 1800));

    const minutes = Math.floor(remainingSecs / 60);
    const seconds = Math.floor(remainingSecs % 60);
    return `${minutes.toString().padStart(2, '0')}:${seconds.toString().padStart(2, '0')}`;
  };

  useEffect(() => {
    if (profile.globalHearts < 3 && profile.lastHeartLostAt) {
      const now = Date.now();
      const lostTime = new Date(profile.lastHeartLostAt).getTime();
      const elapsedSecs = (now - lostTime) / 1000;
      const heartsToRegen = Math.floor(elapsedSecs / 1800);

      if (heartsToRegen > 0) {
        updateProfileAndSave((prev) => {
          const nextHearts = Math.min(3, (prev.globalHearts ?? 3) + heartsToRegen);
          const nextTime =
            nextHearts === 3
              ? null
              : new Date(lostTime + heartsToRegen * 1800 * 1000).toISOString();

          return {
            ...prev,
            globalHearts: nextHearts,
            lastHeartLostAt: nextTime,
          };
        });
      }
    }
  }, [timeTicker, profile.globalHearts, profile.lastHeartLostAt]);

  // Unified save helper for profile progress
  const updateProfileAndSave = async (updater: (prev: typeof profile) => typeof profile) => {
    setProfile((prev) => {
      const next = updater(prev);
      if (auth.currentUser) {
        // Enregistrer dans Firestore
        setDoc(doc(db, 'users', auth.currentUser.uid), {
          ...next,
          userId: auth.currentUser.uid,
          updatedAt: new Date().toISOString(),
        }).catch((err) => {
          handleFirestoreError(err, OperationType.WRITE, `users/${auth.currentUser.uid}`);
        });
      } else {
        // Enregistrer dans sessionStorage pour le mode invité
        sessionStorage.setItem('connexions_guest_profile', JSON.stringify(next));
      }
      return next;
    });
  };

  // Auth subscription state
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setAuthLoading(true);
      if (user) {
        setCurrentUser(user);

        // Charger le profil depuis Firestore
        let loadedProfile: any = null;
        try {
          const userDocRef = doc(db, 'users', user.uid);
          const userDocSnap = await getDoc(userDocRef);

          if (userDocSnap.exists()) {
            loadedProfile = userDocSnap.data();
          } else {
            // Création d'un profil initial
            let initialName = user.displayName || user.email?.split('@')[0] || 'Joueur Anonyme';

            // On vérifie s'il y a des progrès faits en invité (sessionStorage) à sauvegarder !
            const guestSaved = sessionStorage.getItem('connexions_guest_profile');
            let initialCompletedIds: number[] = [];
            let initialPerfectGrids: number[] = [];
            let attemptsDistribution = { 4: 0, 5: 0, 6: 0, 7: 0, 8: 0 };
            let dailyStreak = 0;
            let lastPlayedDate = '';
            let totalGamesPlayed = 0;
            let wins = 0;
            let avatar = '🥖';

            if (guestSaved) {
              try {
                const parsed = JSON.parse(guestSaved);
                initialCompletedIds = parsed.completedIds || [];
                initialPerfectGrids = parsed.perfectGrids || [];
                attemptsDistribution = parsed.attemptsDistribution || {
                  4: 0,
                  5: 0,
                  6: 0,
                  7: 0,
                  8: 0,
                };
                dailyStreak = parsed.dailyStreak || 0;
                lastPlayedDate = parsed.lastPlayedDate || '';
                totalGamesPlayed = parsed.totalGamesPlayed || 0;
                wins = parsed.wins || 0;
                avatar = parsed.avatar || '🥖';
                if (parsed.name && parsed.name !== 'Écrivain Invité') {
                  initialName = parsed.name;
                }
              } catch {
                /* ignore malformed JSON, fall back to defaults */
              }
            } else {
              // Si aucun progrès d'invité, récupérer les anciennes données de localStorage (rétrocompatibilité)
              const legacySaved = localStorage.getItem('connexions_player_profile_v2');
              if (legacySaved) {
                try {
                  const parsed = JSON.parse(legacySaved);
                  initialCompletedIds = parsed.completedIds || [];
                  initialPerfectGrids = parsed.perfectGrids || [];
                  attemptsDistribution = parsed.attemptsDistribution || {
                    4: 0,
                    5: 0,
                    6: 0,
                    7: 0,
                    8: 0,
                  };
                  dailyStreak = parsed.dailyStreak || 0;
                  lastPlayedDate = parsed.lastPlayedDate || '';
                  totalGamesPlayed = parsed.totalGamesPlayed || 0;
                  wins = parsed.wins || 0;
                  avatar = parsed.avatar || '🥖';
                  initialName = parsed.name || initialName;
                } catch {
                  /* ignore malformed JSON, fall back to defaults */
                }
              }
            }

            loadedProfile = {
              userId: user.uid,
              name: initialName,
              avatar: avatar,
              completedIds: initialCompletedIds,
              perfectGrids: initialPerfectGrids,
              dailyStreak: dailyStreak,
              lastPlayedDate: lastPlayedDate,
              totalGamesPlayed: totalGamesPlayed,
              wins: wins,
              attemptsDistribution: attemptsDistribution,
              updatedAt: new Date().toISOString(),
            };

            await setDoc(userDocRef, loadedProfile);
          }
        } catch (err) {
          console.error('Erreur de chargement du profil Firestore:', err);
        }

        if (loadedProfile) {
          setProfile({
            name: loadedProfile.name || 'Joueur Anonyme',
            avatar: loadedProfile.avatar || '🥖',
            completedIds: loadedProfile.completedIds || [],
            perfectGrids: loadedProfile.perfectGrids || [],
            dailyStreak: loadedProfile.dailyStreak || 0,
            lastPlayedDate: loadedProfile.lastPlayedDate || '',
            totalGamesPlayed: loadedProfile.totalGamesPlayed || 0,
            wins: loadedProfile.wins || 0,
            attemptsDistribution: loadedProfile.attemptsDistribution || {
              4: 0,
              5: 0,
              6: 0,
              7: 0,
              8: 0,
            },
            globalHearts: 3,
            lastHeartLostAt: loadedProfile.lastHeartLostAt || null,
            validatedStars: loadedProfile.validatedStars || {},
            currentChapterId: loadedProfile.currentChapterId || null,
            currentChapterCompletedLevels: loadedProfile.currentChapterCompletedLevels || [],
            currentChapterStars: loadedProfile.currentChapterStars || {},
            selectedSkin: loadedProfile.selectedSkin || 'classic',
          });
        }
      } else {
        setCurrentUser(null);
        // Mode Invité : Charger depuis sessionStorage
        const guestSaved = sessionStorage.getItem('connexions_guest_profile');
        if (guestSaved) {
          try {
            const parsed = JSON.parse(guestSaved);
            setProfile({
              name: parsed.name || 'Écrivain Invité',
              avatar: parsed.avatar || '🥐',
              completedIds: parsed.completedIds || [],
              perfectGrids: parsed.perfectGrids || [],
              dailyStreak: parsed.dailyStreak || 0,
              lastPlayedDate: parsed.lastPlayedDate || '',
              totalGamesPlayed: parsed.totalGamesPlayed || 0,
              wins: parsed.wins || 0,
              attemptsDistribution: parsed.attemptsDistribution || { 4: 0, 5: 0, 6: 0, 7: 0, 8: 0 },
              globalHearts: 3,
              lastHeartLostAt: parsed.lastHeartLostAt || null,
              validatedStars: parsed.validatedStars || {},
              currentChapterId: parsed.currentChapterId || null,
              currentChapterCompletedLevels: parsed.currentChapterCompletedLevels || [],
              currentChapterStars: parsed.currentChapterStars || {},
              selectedSkin: parsed.selectedSkin || 'classic',
            });
          } catch {
            initDefaultGuest();
          }
        } else {
          initDefaultGuest();
        }
      }
      setAuthLoading(false);
    });

    return () => unsubscribe();
  }, []);

  const initDefaultGuest = () => {
    const defaultProfile = {
      name: 'Écrivain Invité',
      avatar: '🥐',
      completedIds: [],
      perfectGrids: [],
      dailyStreak: 0,
      lastPlayedDate: '',
      totalGamesPlayed: 0,
      wins: 0,
      attemptsDistribution: { 4: 0, 5: 0, 6: 0, 7: 0, 8: 0 },
      globalHearts: 3,
      lastHeartLostAt: null,
      validatedStars: {},
      currentChapterId: null,
      currentChapterCompletedLevels: [],
      currentChapterStars: {},
      selectedSkin: 'classic',
    };
    setProfile(defaultProfile);
    sessionStorage.setItem('connexions_guest_profile', JSON.stringify(defaultProfile));
  };

  const handleAuthSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setAuthError(null);
    setAuthFormLoading(true);

    const email = authEmail.trim();
    const password = authPassword;

    if (!email || !password) {
      setAuthError('Veuillez remplir tous les champs.');
      setAuthFormLoading(false);
      return;
    }

    try {
      if (authTab === 'signup') {
        const displayName = authDisplayName.trim();
        if (!displayName) {
          setAuthError("Veuillez saisir un nom d'écrivain.");
          setAuthFormLoading(false);
          return;
        }

        if (password.length < 6) {
          setAuthError('Le mot de passe doit comporter au moins 6 caractères.');
          setAuthFormLoading(false);
          return;
        }

        if (password !== authConfirmPassword) {
          setAuthError('Les mots de passe ne correspondent pas.');
          setAuthFormLoading(false);
          return;
        }

        // Create Firebase credential
        const cred = await createUserWithEmailAndPassword(auth, email, password);

        // Update auth displayName
        if (cred.user) {
          await firebaseUpdateProfile(cred.user, { displayName });

          // Let's create user document in Firestore on the spot, merging currently made guest progress!
          const guestSaved = sessionStorage.getItem('connexions_guest_profile');
          let initialCompletedIds: number[] = [];
          let initialPerfectGrids: number[] = [];
          let attemptsDistribution = { 4: 0, 5: 0, 6: 0, 7: 0, 8: 0 };
          let dailyStreak = 0;
          let lastPlayedDate = '';
          let totalGamesPlayed = 0;
          let wins = 0;
          let avatar = '🥐';

          if (guestSaved) {
            try {
              const parsed = JSON.parse(guestSaved);
              initialCompletedIds = parsed.completedIds || [];
              initialPerfectGrids = parsed.perfectGrids || [];
              attemptsDistribution = parsed.attemptsDistribution || {
                4: 0,
                5: 0,
                6: 0,
                7: 0,
                8: 0,
              };
              dailyStreak = parsed.dailyStreak || 0;
              lastPlayedDate = parsed.lastPlayedDate || '';
              totalGamesPlayed = parsed.totalGamesPlayed || 0;
              wins = parsed.wins || 0;
              avatar = parsed.avatar || '🥐';
            } catch {
              /* ignore malformed JSON, fall back to defaults */
            }
          }

          const newUserProfile = {
            userId: cred.user.uid,
            name: displayName,
            avatar: avatar,
            completedIds: initialCompletedIds,
            perfectGrids: initialPerfectGrids,
            dailyStreak: dailyStreak,
            lastPlayedDate: lastPlayedDate,
            totalGamesPlayed: totalGamesPlayed,
            wins: wins,
            attemptsDistribution: attemptsDistribution,
            updatedAt: new Date().toISOString(),
          };

          await setDoc(doc(db, 'users', cred.user.uid), newUserProfile);

          setProfile({
            name: displayName,
            avatar,
            completedIds: initialCompletedIds,
            perfectGrids: initialPerfectGrids,
            dailyStreak,
            lastPlayedDate,
            totalGamesPlayed,
            wins,
            attemptsDistribution,
          });
        }

        setStatusMessage({
          text: `Compte créé avec succès ! Bienvenue ${displayName}.`,
          type: 'info',
        });
      } else {
        // Login flow
        await signInWithEmailAndPassword(auth, email, password);
        setStatusMessage({
          text: 'Connexion réussie ! Vos données ont été chargées.',
          type: 'info',
        });
      }

      // Close modal and clean fields
      setShowAuthModal(false);
      setAuthEmail('');
      setAuthPassword('');
      setAuthConfirmPassword('');
      setAuthDisplayName('');
    } catch (err: any) {
      console.error('Auth process error:', err);
      let msg = "Une erreur est survenue lors de l'authentification.";
      if (err.code === 'auth/email-already-in-use') {
        msg = 'Cette adresse courriel est déjà associée à un compte permanent.';
      } else if (err.code === 'auth/weak-password') {
        msg = 'Le mot de passe choisi est trop faible (minimum 6 caractères).';
      } else if (err.code === 'auth/invalid-email') {
        msg = "L'adresse courriel saisie n'est pas valide.";
      } else if (
        err.code === 'auth/invalid-credential' ||
        err.code === 'auth/user-not-found' ||
        err.code === 'auth/wrong-password'
      ) {
        msg = 'Adresse courriel ou mot de passe incorrect.';
      } else if (err.code === 'auth/operation-not-allowed') {
        msg =
          "La connexion par e-mail/mot de passe n'est pas activée. Pour l'activer, allez dans la Console Firebase > Authentication > Sign-in method et activez l'E-mail/Mot de passe. Sinon, utilisez la connexion Google ci-dessous !";
      }
      setAuthError(msg);
    } finally {
      setAuthFormLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    setAuthError(null);
    setAuthFormLoading(true);
    try {
      playSfx(380, 'sine', 0.08);
      const provider = new GoogleAuthProvider();
      const cred = await signInWithPopup(auth, provider);
      if (cred.user) {
        setStatusMessage({
          text: 'Connexion Google réussie ! Vos données ont été chargées.',
          type: 'info',
        });
        setShowAuthModal(false);
      }
    } catch (err: any) {
      console.error('Google auth error:', err);
      let msg = "Une erreur est survenue lors de l'authentification Google.";
      if (err.code === 'auth/popup-blocked') {
        msg = 'La fenêtre pop-up de connexion a été bloquée par votre navigateur.';
      } else if (err.code === 'auth/cancelled-popup-request') {
        msg = "L'authentification a été annulée.";
      } else if (err.code === 'auth/operation-not-allowed') {
        msg =
          "La connexion par Google n'est pas activée. Pour l'activer, allez dans la Console Firebase > Authentication > Sign-in method et activez Google.";
      }
      setAuthError(msg);
    } finally {
      setAuthFormLoading(false);
    }
  };

  const setPlayerName = (name: string) => {
    updateProfileAndSave((prev) => ({ ...prev, name }));
  };

  const setCompletedLevels = (completed: number[] | ((prev: number[]) => number[])) => {
    updateProfileAndSave((prev) => {
      const completedIds =
        typeof completed === 'function' ? completed(prev.completedIds) : completed;
      return { ...prev, completedIds };
    });
  };

  const updateProfileOnGameFinished = (won: boolean, isPerfect: boolean, guessesCount: number) => {
    updateProfileAndSave((prev) => {
      const completedIds = [...prev.completedIds];
      const perfectGrids = [...prev.perfectGrids];
      const validatedStars = { ...(prev.validatedStars || {}) };
      let globalHearts = prev.globalHearts ?? 3;
      let lastHeartLostAt = prev.lastHeartLostAt || null;
      let currentChapterId = prev.currentChapterId || null;
      let currentChapterCompletedLevels = [...(prev.currentChapterCompletedLevels || [])];
      let currentChapterStars = { ...(prev.currentChapterStars || {}) };

      if (won) {
        if (gameMode === 'campaign') {
          const chId = puzzle.chapterId;
          currentChapterId = chId;

          // Calculate stars based on remaining lives
          let earnedStars = 1;
          if (lives === 4) earnedStars = 3;
          else if (lives === 2 || lives === 3) earnedStars = 2;

          if (completedIds.includes(puzzle.id)) {
            // Already completed level: directly update validated stars permanently
            validatedStars[puzzle.id] = Math.max(validatedStars[puzzle.id] || 0, earnedStars);
          } else {
            // Normal progress inside campaign
            currentChapterStars[puzzle.id] = Math.max(
              currentChapterStars[puzzle.id] || 0,
              earnedStars,
            );
            if (!currentChapterCompletedLevels.includes(puzzle.id)) {
              currentChapterCompletedLevels.push(puzzle.id);
            }

            // Check if Chapter is fully complete (all 5 levels belong to this chapter)
            const chPuzzles = PUZZLES.filter((p) => p.chapterId === chId);
            const isChapterComplete = chPuzzles.every(
              (p) => p.id === puzzle.id || currentChapterCompletedLevels.includes(p.id),
            );

            if (isChapterComplete) {
              // Validate chapter stars and completed ids permanently
              currentChapterCompletedLevels.forEach((id) => {
                if (!completedIds.includes(id)) {
                  completedIds.push(id);
                }
                validatedStars[id] = currentChapterStars[id] || 1;
              });
              // Clear current chapter progress from buffer
              currentChapterId = null;
              currentChapterCompletedLevels = [];
              currentChapterStars = {};

              // Trigger Chapter Completion Overlay after a small timeout
              setTimeout(() => {
                setChapterFinishedSuccess(chId);
              }, 600);
            }
          }

          if (isPerfect && !perfectGrids.includes(puzzle.id)) {
            perfectGrids.push(puzzle.id);
          }
        } else {
          // Daily Mode success
          if (isPerfect && !perfectGrids.includes(puzzle.id)) {
            perfectGrids.push(puzzle.id);
          }
        }
      } else {
        // Lost!
        if (gameMode === 'campaign') {
          // Unlimited campaign lives for now
          globalHearts = 3;
          lastHeartLostAt = null;
          // Only clear the current failed level's state key from sessionStorage to start fresh on retry.
          const stateKey = `connexions_state_puzzle_${puzzle.id}`;
          sessionStorage.removeItem(stateKey);
        }
      }

      const totalGamesPlayed = prev.totalGamesPlayed + 1;
      const wins = prev.wins + (won ? 1 : 0);

      const attemptsDistribution = { ...prev.attemptsDistribution };
      if (won) {
        attemptsDistribution[guessesCount] = (attemptsDistribution[guessesCount] || 0) + 1;
      }

      let dailyStreak = prev.dailyStreak;
      let lastPlayedDate = prev.lastPlayedDate;
      if (gameMode === 'daily') {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        const yesterdayStr = yesterday.toISOString().split('T')[0];

        if (won) {
          if (prev.lastPlayedDate === yesterdayStr) {
            dailyStreak += 1;
          } else if (prev.lastPlayedDate !== dateStr) {
            dailyStreak = 1;
          }
          lastPlayedDate = dateStr;
        }
      }

      return {
        ...prev,
        completedIds,
        perfectGrids,
        totalGamesPlayed,
        wins,
        attemptsDistribution,
        dailyStreak,
        lastPlayedDate,
        globalHearts,
        lastHeartLostAt,
        validatedStars,
        currentChapterId,
        currentChapterCompletedLevels,
        currentChapterStars,
      };
    });
  };

  const [isEditingName, setIsEditingName] = useState<boolean>(false);

  // --- Helpers for Progression System ---
  const isLevelCompleted = (puzzleId: number) => {
    return (
      profile.completedIds.includes(puzzleId) ||
      (profile.currentChapterId !== null &&
        (profile.currentChapterCompletedLevels || []).includes(puzzleId))
    );
  };

  const getCellThemeStyles = (isSelectedCell: boolean, isShakingCell: boolean) => {
    const skin = profile.selectedSkin || 'classic';
    let base: string;

    if (skin === 'midnight') {
      base = isSelectedCell
        ? 'bg-[#EAEA10] text-[#1E1E24] border-transparent scale-95 shadow-sm font-bold'
        : 'bg-[#2E2E38] text-neutral-100 border-[#3E3E4C] hover:bg-[#3E3E4C] active:scale-95 shadow-xs shadow-black/20';
    } else if (skin === 'cafe') {
      base = isSelectedCell
        ? 'bg-[#584020] text-amber-50 border-transparent scale-95 shadow-xs font-bold'
        : 'bg-[#F4EBD0] text-[#584020] border-[#D6C5A0] hover:bg-[#EEDCB5] active:scale-95 shadow-2xs';
    } else if (skin === 'emerald') {
      base = isSelectedCell
        ? 'bg-[#BCE8C5] text-[#0E3A20] border-transparent scale-95 shadow-sm font-bold'
        : 'bg-[#0E3A20] text-emerald-100 border-[#185330] hover:bg-[#144b2a] active:scale-95 shadow-2xs';
    } else if (skin === 'royal') {
      base = isSelectedCell
        ? 'bg-[#EAB308] text-[#2A1542] border-transparent scale-95 shadow-sm font-bold'
        : 'bg-[#2A1542] text-amber-200 border-[#422566] hover:bg-[#381c57] active:scale-95 shadow-2xs';
    } else {
      // Classic (new dark/geometric direction) - selection color follows the active chapter's mood
      const accent = getChapterAccent(puzzle.chapterId);
      base = isSelectedCell
        ? `${accent.bg} ${accent.textOn} border-transparent scale-95 font-bold`
        : 'bg-noir-surface text-noir-text font-bold border-noir-border hover:border-noir-muted active:scale-95';
    }

    if (isShakingCell) {
      base = 'animate-shake border-rose-500 bg-rose-500/10 text-rose-400 font-bold';
    }

    return base;
  };

  // --- Campaign States ---
  const [activePuzzleIndex, setActivePuzzleIndex] = useState<number>(() => {
    const levelSaved = localStorage.getItem('connexions_selected_level');
    if (levelSaved) {
      const parsed = parseInt(levelSaved, 10);
      const exists = PUZZLES.some((p) => p.id === parsed);
      if (exists) return PUZZLES.findIndex((p) => p.id === parsed);
    }
    const saved = localStorage.getItem('connexions_active_id');
    if (saved) {
      const parsed = parseInt(saved, 10);
      const exists = PUZZLES.some((p) => p.id === parsed);
      if (exists) return PUZZLES.findIndex((p) => p.id === parsed);
    }
    return 0;
  });

  const [selectedCampaignChapterId, setSelectedCampaignChapterId] = useState<number | null>(() => {
    const saved = localStorage.getItem('connexions_selected_chapter');
    return saved ? parseInt(saved, 10) : null;
  });

  const [selectedCampaignLevelId, setSelectedCampaignLevelId] = useState<number | null>(() => {
    const saved = localStorage.getItem('connexions_selected_level');
    return saved ? parseInt(saved, 10) : null;
  });

  // Active puzzle based on mode
  const campaignPuzzle = PUZZLES[activePuzzleIndex] || PUZZLES[0];

  // --- Daily Challenge Deterministic Setup ---
  const today = new Date();
  const dateStr = today.toISOString().split('T')[0]; // YYYY-MM-DD
  const dayHash = today.getDate() + (today.getMonth() + 1) * 31 + today.getFullYear();
  // Select daily puzzle deterministically
  const dailyPuzzleId = (dayHash % 25) + 1; // 1 to 25
  const dailyPuzzle = PUZZLES.find((p) => p.id === dailyPuzzleId) || PUZZLES[0];

  // Current active puzzle object
  const puzzle = gameMode === 'campaign' ? campaignPuzzle : dailyPuzzle;

  // --- Campaign Calculations for Majestic Dashboard ---
  const currentTotalStars =
    (Object.values(profile.validatedStars || {}) as number[]).reduce(
      (acc: number, val: number) => acc + (val || 0),
      0,
    ) +
    (Object.values(profile.currentChapterStars || {}) as number[]).reduce(
      (acc: number, val: number) => acc + (val || 0),
      0,
    );

  const completedChapters = CHAPTERS.filter((ch) => {
    const chPuzzles = PUZZLES.filter((p) => p.chapterId === ch.id);
    return chPuzzles.length > 0 && chPuzzles.every((p) => profile.completedIds.includes(p.id));
  }).length;

  const percentComplete =
    PUZZLES.length > 0 ? Math.round((profile.completedIds.length / PUZZLES.length) * 100) : 0;

  const [chapterFinishedSuccess, setChapterFinishedSuccess] = useState<number | null>(null);

  // --- Gameplay States ---
  const [words, setWords] = useState<WordItem[]>([]);
  const [selectedWords, setSelectedWords] = useState<string[]>([]);
  const [solvedCats, setSolvedCats] = useState<number[]>([]);
  const [lives, setLives] = useState<number>(4);
  const [guesses, setGuesses] = useState<string[][]>([]);
  const [statusMessage, setStatusMessage] = useState<{
    text: string;
    type: 'info' | 'success' | 'error' | 'warning' | null;
  }>({ text: '', type: null });
  const [gameEnded, setGameEnded] = useState<boolean>(false);
  const [resultStatus, setResultStatus] = useState<'won' | 'lost' | null>(null);

  // --- Timer state for Daily Challenge ---
  const [timerSeconds, setTimerSeconds] = useState<number>(0);
  const [timerRunning, setTimerRunning] = useState<boolean>(false);
  const [startedAt, setStartedAt] = useState<number | null>(null);

  // --- Daily Challenge Start Overlay & Countdown ---
  const [dailyStarted, setDailyStarted] = useState<boolean>(false);
  const [dailyCountdown, setDailyCountdown] = useState<number | null>(null);

  // --- Last Category Challenge States ---
  const [challengeValue, setChallengeValue] = useState<string>('');
  const [isChallengeShaking, setIsChallengeShaking] = useState<boolean>(false);

  // --- Home Gate Screen (new dark/geometric art direction, rolled out screen by screen) ---
  const [showHomeGate, setShowHomeGate] = useState<boolean>(true);

  // --- Sidebar & UI Panel States ---
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [showRules, setShowRules] = useState<boolean>(false);
  const [showHistory, setShowHistory] = useState<boolean>(false);
  const [shakingCells, setShakingCells] = useState<string[]>([]);
  const [hintAvailable, setHintAvailable] = useState<boolean>(true);
  const [hintText, setHintText] = useState<string | null>(null);

  // --- Custom Audio States ---
  const [soundEffectsEnabled, setSoundEffectsEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('connexions_sfx_enabled');
    return saved !== 'false';
  });
  const [musicEnabled, setMusicEnabled] = useState<boolean>(() => {
    const saved = localStorage.getItem('connexions_music_enabled');
    return saved !== 'false'; // music on by default, starts as soon as the browser allows it
  });

  const audioCtxRef = useRef<AudioContext | null>(null);
  const schedulerIntervalRef = useRef<any>(null);

  // Live score board for the Daily Challenge
  interface LeaderboardEntry {
    name: string;
    time: number; // in seconds
    guessesCount: number;
    date: string;
    isUser?: boolean;
  }

  const [dailyLeaderboard, setDailyLeaderboard] = useState<LeaderboardEntry[]>([]);

  // Sound effects Web Audio synth helper
  const playSfx = (freq: number, type: OscillatorType = 'sine', duration = 0.08, vol = 0.08) => {
    if (!soundEffectsEnabled) return;
    try {
      const ctx = new (window.AudioContext || (window as any).webkitAudioContext)();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();

      osc.type = type;
      osc.frequency.setValueAtTime(freq, ctx.currentTime);

      gain.gain.setValueAtTime(vol, ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);

      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start();
      osc.stop(ctx.currentTime + duration);
    } catch {
      /* ignore Web Audio unsupported / blocked errors */
    }
  };

  const playSuccessSfx = () => {
    if (!soundEffectsEnabled) return;
    setTimeout(() => playSfx(261.63, 'triangle', 0.15, 0.1), 0); // C4
    setTimeout(() => playSfx(329.63, 'triangle', 0.15, 0.1), 100); // E4
    setTimeout(() => playSfx(392.0, 'triangle', 0.15, 0.1), 200); // G4
    setTimeout(() => playSfx(523.25, 'triangle', 0.35, 0.12), 300); // C5
  };

  const playFailureSfx = () => {
    if (!soundEffectsEnabled) return;
    setTimeout(() => playSfx(170, 'sawtooth', 0.25, 0.08), 0);
    setTimeout(() => playSfx(120, 'sawtooth', 0.35, 0.1), 150);
  };

  const playOneAwaySfx = () => {
    if (!soundEffectsEnabled) return;
    setTimeout(() => playSfx(349.23, 'sine', 0.12, 0.08), 0); // F4
    setTimeout(() => playSfx(293.66, 'sine', 0.2, 0.1), 100); // D4
  };

  // --- Ambient Music Loop Synthesizer ---
  // An upbeat, syncopated lounge / lo-fi step-sequencer of chords and rhythms
  const stopAmbientMusic = () => {
    if (schedulerIntervalRef.current) {
      clearInterval(schedulerIntervalRef.current);
      schedulerIntervalRef.current = null;
    }
    if (audioCtxRef.current) {
      audioCtxRef.current.close().catch(() => {});
      audioCtxRef.current = null;
    }
  };

  const startAmbientMusic = () => {
    stopAmbientMusic(); // Ensure no duplicates

    try {
      const audioCtx = new (window.AudioContext || (window as any).webkitAudioContext)();
      audioCtxRef.current = audioCtx;

      let step = 0;
      let chordIndex = 0;

      // note triggering scheduler running at 315ms per step (~95 BPM upbeat swing)
      schedulerIntervalRef.current = setInterval(() => {
        if (!musicEnabled || audioCtx.state === 'suspended') return;

        // Sweet French Jazzy/Lounge progression: Cmaj7 -> Am7 -> Dm7 -> G7
        const progression = [
          { bass: 65.41, chords: [130.81, 196.0, 246.94, 329.63] }, // C2, C3, G3, B3, E4
          { bass: 55.0, chords: [110.0, 164.81, 220.0, 261.63] }, // A1, A2, E3, A3, C4
          { bass: 73.42, chords: [146.83, 220.0, 293.66, 349.23] }, // D2, D3, A3, D4, F4
          { bass: 49.0, chords: [98.0, 146.83, 196.0, 246.94] }, // G1, G2, D3, G3, B3
        ];

        const active = progression[chordIndex];
        const time = audioCtx.currentTime;

        // Custom synthesizer note generator helper
        const triggerSynthNote = (
          freq: number,
          vol: number,
          attackTime: number,
          decayTime: number,
        ) => {
          const osc = audioCtx.createOscillator();
          const gainNode = audioCtx.createGain();
          const filterNode = audioCtx.createBiquadFilter();

          osc.type = 'sine';
          osc.frequency.setValueAtTime(freq, time);

          // Subtle lofi organic pitch tremor (vibrato)
          const vibratoOsc = audioCtx.createOscillator();
          const vibratoGain = audioCtx.createGain();
          vibratoOsc.frequency.value = 4.8;
          vibratoGain.gain.value = 1.3;
          vibratoOsc.connect(vibratoGain);
          vibratoGain.connect(osc.frequency);
          vibratoOsc.start();

          // Lowpass filter for warm cafe feel
          filterNode.type = 'lowpass';
          filterNode.frequency.setValueAtTime(700, time);

          // Volume Envelope
          gainNode.gain.setValueAtTime(0, time);
          gainNode.gain.linearRampToValueAtTime(vol, time + attackTime);
          gainNode.gain.exponentialRampToValueAtTime(0.0001, time + attackTime + decayTime);

          osc.connect(filterNode);
          filterNode.connect(gainNode);
          gainNode.connect(audioCtx.destination);

          osc.start();
          osc.stop(time + attackTime + decayTime + 0.1);
        };

        // Synthesize the 8-step groove pattern
        if (step === 0 || step === 4) {
          // Deep warm bass note
          triggerSynthNote(active.bass, 0.18, 0.08, 0.5);

          // Woodblock/rimshot rhythm click
          const rimOsc = audioCtx.createOscillator();
          const rimGain = audioCtx.createGain();
          rimOsc.type = 'triangle';
          rimOsc.frequency.setValueAtTime(1100, time);
          rimOsc.frequency.exponentialRampToValueAtTime(100, time + 0.02);
          rimGain.gain.setValueAtTime(0.03, time);
          rimGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.02);

          rimOsc.connect(rimGain);
          rimGain.connect(audioCtx.destination);
          rimOsc.start();
          rimOsc.stop(time + 0.025);
        }

        if (step === 2 || step === 5) {
          // Play high melodic bells
          const melodyFreq = step === 2 ? active.chords[3] * 1.5 : active.chords[2] * 2.0;
          triggerSynthNote(melodyFreq, 0.08, 0.04, 0.35);
        }

        if (step === 1 || step === 3 || step === 6) {
          // Faint middle chord accompaniment
          const chordFreq = active.chords[step % active.chords.length];
          triggerSynthNote(chordFreq, 0.09, 0.06, 0.25);
        }

        if (step === 7) {
          // Micro brush brush/shaker beat
          const shakerOsc = audioCtx.createOscillator();
          const shakerGain = audioCtx.createGain();
          const shakerFilter = audioCtx.createBiquadFilter();

          shakerOsc.type = 'sawtooth';
          shakerOsc.frequency.setValueAtTime(8500, time);

          shakerFilter.type = 'bandpass';
          shakerFilter.frequency.setValueAtTime(6500, time);
          shakerFilter.Q.setValueAtTime(12, time);

          shakerGain.gain.setValueAtTime(0.012, time);
          shakerGain.gain.exponentialRampToValueAtTime(0.0001, time + 0.02);

          shakerOsc.connect(shakerFilter);
          shakerFilter.connect(shakerGain);
          shakerGain.connect(audioCtx.destination);

          shakerOsc.start();
          shakerOsc.stop(time + 0.025);
        }

        // Cycle rhythm steps and progression
        step = (step + 1) % 8;
        if (step === 0) {
          chordIndex = (chordIndex + 1) % progression.length;
        }
      }, 315);
    } catch (e) {
      console.warn('Failed to start synthesizer audio context', e);
    }
  };

  // Keep background scheduler synched with music toggle state
  useEffect(() => {
    localStorage.setItem('connexions_music_enabled', musicEnabled ? 'true' : 'false');
    if (musicEnabled) {
      startAmbientMusic();
    } else {
      stopAmbientMusic();
    }
    return () => stopAmbientMusic();
  }, [musicEnabled]);

  // Try to play or update music context on user click input
  const handleUserGestureAudioTrigger = () => {
    if (musicEnabled && audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
      audioCtxRef.current.resume().catch(() => {});
    }
  };

  // --- Daily Timer Effect ---
  useEffect(() => {
    let timerInterval: any = null;
    if (timerRunning && startedAt && !gameEnded) {
      // Set immediately on transition or mount
      const elapsed = Math.floor((Date.now() - startedAt) / 1000);
      setTimerSeconds(elapsed >= 0 ? elapsed : 0);

      timerInterval = setInterval(() => {
        const currentElapsed = Math.floor((Date.now() - startedAt) / 1000);
        setTimerSeconds(currentElapsed >= 0 ? currentElapsed : 0);
      }, 1000);
    }
    return () => {
      if (timerInterval) clearInterval(timerInterval);
    };
  }, [timerRunning, startedAt, gameEnded]);

  // --- Daily Countdown Effect ---
  useEffect(() => {
    if (dailyCountdown === null) return;

    if (dailyCountdown === 0) {
      // Done counting down! Start the game
      setDailyStarted(true);
      const now = Date.now();
      setStartedAt(now);
      setTimerRunning(true);
      setDailyCountdown(null);
      playSfx(440, 'sine', 0.2, 0.12); // High beep for "GO!"
      return;
    }

    const timer = setTimeout(() => {
      setDailyCountdown((prev) => (prev !== null ? prev - 1 : null));
      if (dailyCountdown > 1) {
        playSfx(300, 'sine', 0.08, 0.08); // Normal tick beep
      }
    }, 1000);

    return () => clearTimeout(timer);
  }, [dailyCountdown]);

  // --- Daily Challenge Leaderboard Mock Generator & Persister ---
  useEffect(() => {
    const boardKey = `connexions_leaderboard_${dateStr}`;
    const savedBoard = localStorage.getItem(boardKey);

    if (savedBoard) {
      setDailyLeaderboard(JSON.parse(savedBoard));
    } else {
      // Deterministic seed generation of French players for the day
      const namesPool = [
        'Jean-Pierre',
        'Sophie L.',
        'Valentin',
        'Mireille',
        'Lucas_21',
        'Charlotte',
        'Yohan',
        'Amandine',
        'Sébastien',
        'Nathalie',
        'Cédric',
        'Clémentine',
      ];

      // Shuffle name pool deterministically according to today's date hash
      const seededScores: LeaderboardEntry[] = [];
      const count = 5;

      for (let i = 0; i < count; i++) {
        // Compute pseudo random index based on date hash
        const nameIdx = (dayHash + i * 7) % namesPool.length;
        // Compute completion times in seconds (e.g. from 48 seconds up to 210 seconds)
        const timeSec = 52 + ((dayHash * (i + 1)) % 138);
        const guessCount = 4 + (i % 3);

        seededScores.push({
          name: namesPool[nameIdx],
          time: timeSec,
          guessesCount: guessCount,
          date: dateStr,
          isUser: false,
        });
      }

      // Sort scores best time first
      seededScores.sort((a, b) => a.time - b.time);
      setDailyLeaderboard(seededScores);
      localStorage.setItem(boardKey, JSON.stringify(seededScores));
    }
  }, [dateStr, dayHash]);

  // Handle player name save
  const handleSavePlayerName = (nameInput: string) => {
    const trimmed = nameInput.trim() || 'Joueur';
    setPlayerName(trimmed);
    localStorage.setItem('connexions_player_name', trimmed);
    setIsEditingName(false);
    playSfx(440, 'sine', 0.15);
  };

  // --- Dynamic Level Setup based on mode or index ---
  useEffect(() => {
    // Preserve settings
    sessionStorage.setItem('connexions_game_mode', gameMode);

    let stateKey = `connexions_state_puzzle_${puzzle.id}`;
    if (gameMode === 'daily') {
      stateKey = `connexions_state_daily_${dateStr}`;
    }

    let isSubscribed = true;

    const loadAsyncState = async () => {
      let parsed: GameHistoryState | null = null;

      if (currentUser) {
        // Load from Firestore
        try {
          const docRef = doc(db, 'users', currentUser.uid, 'game_states', stateKey);
          const docSnap = await getDoc(docRef);
          if (docSnap.exists() && isSubscribed) {
            parsed = docSnap.data() as GameHistoryState;
          }
        } catch (err) {
          console.error('Error loading Firestore GameState:', err);
        }
      } else {
        // Load from sessionStorage
        const savedState = sessionStorage.getItem(stateKey);
        if (savedState) {
          try {
            parsed = JSON.parse(savedState);
          } catch {
            /* ignore malformed JSON, fall back to defaults */
          }
        }
      }

      if (!isSubscribed) return;

      if (parsed) {
        // Validate that the saved words match the current active puzzle's correct words pool
        const puzzleWords = new Set(puzzle.cats.flatMap((c) => c.words));
        const isMatchingPuzzle =
          parsed.shuffledWords &&
          parsed.shuffledWords.length > 0 &&
          parsed.shuffledWords.every((w: any) => puzzleWords.has(w.word));

        if (!isMatchingPuzzle) {
          // Contaminated state or layout mismatch, force reset to fresh state!
          parsed = null;
        }
      }

      if (parsed) {
        setSolvedCats(parsed.solvedCats || []);
        setLives(parsed.lives ?? 4);

        let loadedGuesses: string[][] = [];
        if (parsed.guesses) {
          loadedGuesses = (parsed.guesses as any).map((g: any) => {
            if (typeof g === 'string') {
              return g.split(',');
            }
            return g;
          });
        }
        setGuesses(loadedGuesses);

        setSelectedWords(parsed.selectedWords || []);
        setGameEnded(parsed.isFinished || false);
        setResultStatus(parsed.isFinished ? (parsed.lives > 0 ? 'won' : 'lost') : null);

        if (gameMode === 'daily') {
          const hasStarted =
            (parsed.solvedCats && parsed.solvedCats.length > 0) ||
            (parsed.guesses && parsed.guesses.length > 0) ||
            (parsed.elapsedTime && parsed.elapsedTime > 0) ||
            parsed.isFinished ||
            !!parsed.startedAt;

          let loadedStartedAt = parsed.startedAt || null;
          if (hasStarted && !loadedStartedAt) {
            // Extrapolate startedAt from existing elapsedTime
            loadedStartedAt = Date.now() - (parsed.elapsedTime || 0) * 1000;
          }
          setStartedAt(loadedStartedAt);

          if (parsed.isFinished) {
            setTimerSeconds(parsed.elapsedTime || 0);
            setTimerRunning(false);
          } else if (hasStarted && loadedStartedAt) {
            const elapsed = Math.floor((Date.now() - loadedStartedAt) / 1000);
            setTimerSeconds(elapsed >= 0 ? elapsed : 0);
            setTimerRunning(true);
          } else {
            setTimerSeconds(0);
            setTimerRunning(false);
          }

          setDailyStarted(hasStarted);
        } else {
          setTimerRunning(false);
        }

        if (parsed.shuffledWords && parsed.shuffledWords.length > 0) {
          setWords(parsed.shuffledWords);
        } else {
          initializeNewWords(puzzle);
        }
        setStatusMessage({ text: '', type: null });
        setHintText(null);
        setHintAvailable(true);
      } else {
        // Default Fresh Load State
        initializeNewWords(puzzle);
        setSelectedWords([]);
        setSolvedCats([]);
        setLives(4);
        setGuesses([]);
        setGameEnded(false);
        setResultStatus(null);
        setHintText(null);
        setHintAvailable(true);

        if (gameMode === 'daily') {
          setTimerSeconds(0);
          setTimerRunning(false);
          setStartedAt(null);
          setDailyStarted(false);
          setStatusMessage({
            text: '🔴 Mode Défi du jour actif ! Cliquez sur Commencer pour lancer le chrono.',
            type: 'info',
          });
        } else {
          setTimerRunning(false);
          setTimerSeconds(0);
          setStatusMessage({
            text: 'Nouvelle grille commencée. Utilisez les indices au besoin.',
            type: 'info',
          });
        }
      }
    };

    loadAsyncState();

    return () => {
      isSubscribed = false;
    };
  }, [activePuzzleIndex, gameMode, dateStr, currentUser]);

  // Update game state when fields change
  useEffect(() => {
    if (!words.length) return;

    // Only save if the words in state belong to the current active puzzle
    const puzzleWords = new Set(puzzle.cats.flatMap((c) => c.words));
    const isMatchingPuzzle = words.every((w) => puzzleWords.has(w.word));
    if (!isMatchingPuzzle) return;

    const stateKey =
      gameMode === 'daily'
        ? `connexions_state_daily_${dateStr}`
        : `connexions_state_puzzle_${puzzle.id}`;

    const state: any = {
      solvedCats,
      lives,
      guesses,
      selectedWords,
      isFinished: gameEnded,
      shuffledWords: words,
      elapsedTime: timerSeconds,
      startedAt,
    };

    if (currentUser) {
      // Enregistrer dans Firestore (async)
      const firestoreState = {
        ...state,
        guesses: guesses.map((g) => (Array.isArray(g) ? g.join(',') : g)),
        userId: currentUser.uid,
        puzzleId: stateKey,
        updatedAt: new Date().toISOString(),
      };
      setDoc(doc(db, 'users', currentUser.uid, 'game_states', stateKey), firestoreState).catch(
        (err) => {
          handleFirestoreError(
            err,
            OperationType.WRITE,
            `users/${currentUser.uid}/game_states/${stateKey}`,
          );
        },
      );
      if (gameMode === 'campaign') {
        sessionStorage.setItem('connexions_active_id', puzzle.id.toString());
      }
    } else {
      // Enregistrer dans sessionStorage pour le mode invité
      sessionStorage.setItem(stateKey, JSON.stringify(state));
      if (gameMode === 'campaign') {
        sessionStorage.setItem('connexions_active_id', puzzle.id.toString());
      }
    }
  }, [
    words,
    selectedWords,
    solvedCats,
    lives,
    guesses,
    gameEnded,
    puzzle,
    timerSeconds,
    gameMode,
    dateStr,
    currentUser,
    startedAt,
  ]);

  const initializeNewWords = (activePuzzle: Puzzle) => {
    const allWords: WordItem[] = [];
    activePuzzle.cats.forEach((cat, catIdx) => {
      cat.words.forEach((word) => {
        allWords.push({
          id: `${catIdx}-${word.toLowerCase()}`,
          word,
          catIndex: catIdx,
        });
      });
    });
    // Shuffle
    shuffleArray(allWords);
    setWords(allWords);
  };

  const handleRetryLevel = () => {
    handleUserGestureAudioTrigger();
    initializeNewWords(puzzle);
    setSelectedWords([]);
    setSolvedCats([]);
    setGuesses([]);
    setLives(4);
    setGameEnded(false);
    setResultStatus(null);
    setHintText(null);
    setHintAvailable(true);
    setChallengeValue('');

    if (gameMode === 'daily') {
      setDailyStarted(false);
      setTimerRunning(false);
      setTimerSeconds(0);
      setStartedAt(null);
      setDailyCountdown(null);
      setStatusMessage({
        text: '🔴 Grille réinitialisée. Cliquez sur Commencer pour lancer le chrono.',
        type: 'info',
      });
    } else {
      setStatusMessage({ text: 'Grille réinitialisée. Trouvez les connexions !', type: 'info' });
    }

    // Clear from sessionStorage for immediate fresh load
    const stateKey =
      gameMode === 'daily'
        ? `connexions_state_daily_${dateStr}`
        : `connexions_state_puzzle_${puzzle.id}`;
    sessionStorage.removeItem(stateKey);

    playSfx(380, 'sine', 0.1);
  };

  const shuffleArray = (array: any[]) => {
    for (let i = array.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [array[i], array[j]] = [array[j], array[i]];
    }
  };

  const handleShuffle = () => {
    handleUserGestureAudioTrigger();
    playSfx(250, 'triangle', 0.1);
    const shuffled = [...words];
    shuffleArray(shuffled);
    setWords(shuffled);
  };

  const handleClearSelection = () => {
    handleUserGestureAudioTrigger();
    playSfx(180, 'sine', 0.08);
    setSelectedWords([]);
  };

  const handleWordClick = (word: string) => {
    handleUserGestureAudioTrigger();
    if (gameEnded) return;

    if (selectedWords.includes(word)) {
      playSfx(240, 'sine', 0.06);
      setSelectedWords((prev) => prev.filter((w) => w !== word));
    } else {
      if (selectedWords.length >= 4) {
        playSfx(140, 'sawtooth', 0.12);
        setStatusMessage({ text: 'Vous ne devez choisir que 4 mots.', type: 'warning' });
        return;
      }
      playSfx(380, 'sine', 0.06);
      setSelectedWords((prev) => [...prev, word]);
    }
  };

  const handleSubmitChallengeAnswer = (e: React.FormEvent) => {
    e.preventDefault();
    handleUserGestureAudioTrigger();

    const unsolvedCatIndex = [0, 1, 2, 3].find((idx) => !solvedCats.includes(idx));
    if (unsolvedCatIndex === undefined) return;

    const lastCat = puzzle.cats[unsolvedCatIndex];
    const isCorrect = validateChallengeAnswer(challengeValue, lastCat.name);

    if (isCorrect) {
      playSuccessSfx();
      const updatedSolved = [...solvedCats, unsolvedCatIndex];
      setSolvedCats(updatedSolved);
      setChallengeValue('');
      setStatusMessage({
        text: `Bien joué ! C'est le groupe : "${lastCat.name}"`,
        type: 'success',
      });

      // Trigger win
      setGameEnded(true);
      setResultStatus('won');
      setTimerRunning(false);
      updateProfileOnGameFinished(true, lives === 4, guesses.length + 1);

      confetti({
        particleCount: 180,
        spread: 90,
        origin: { y: 0.55 },
        colors: ['#EF4444', '#3B82F6', '#10B981', '#8B5CF6', '#F59E0B'],
      });

      // If campaign, mark level completed
      if (gameMode === 'campaign') {
        if (!completedLevels.includes(puzzle.id)) {
          const updatedLevels = [...completedLevels, puzzle.id];
          setCompletedLevels(updatedLevels);
          localStorage.setItem('connexions_completed_ids', JSON.stringify(updatedLevels));
        }
      } else {
        // Daily Challenge victory
        const boardKey = `connexions_leaderboard_${dateStr}`;
        const currentBoard: LeaderboardEntry[] = JSON.parse(localStorage.getItem(boardKey) || '[]');

        const playerTime = timerSeconds;
        const userEntry: LeaderboardEntry = {
          name: `${playerName} (Vous)`,
          time: playerTime,
          guessesCount: guesses.length + 1,
          date: dateStr,
          isUser: true,
        };

        const newBoard = [...currentBoard, userEntry];
        newBoard.sort((a, b) => a.time - b.time);
        const croppedBoard = newBoard.slice(0, 7);
        setDailyLeaderboard(croppedBoard);
        localStorage.setItem(boardKey, JSON.stringify(croppedBoard));
      }
    } else {
      // Wrong answer
      playOneAwaySfx();
      const nextLives = lives - 1;
      setLives(nextLives);
      setChallengeValue('');
      setIsChallengeShaking(true);
      setTimeout(() => setIsChallengeShaking(false), 560);

      if (nextLives === 0) {
        // Lose the game!
        setGameEnded(true);
        setResultStatus('lost');
        setTimerRunning(false);
        // We do not force-reveal the final category to keep it unspoiled.
        setStatusMessage({
          text: `Niveau échoué ! Retentez votre chance pour dévouvrir cette catégorie mystère.`,
          type: 'error',
        });
        updateProfileOnGameFinished(false, false, guesses.length + 1);

        if (gameMode === 'daily') {
          const boardKey = `connexions_leaderboard_${dateStr}`;
          const currentBoard: LeaderboardEntry[] = JSON.parse(
            localStorage.getItem(boardKey) || '[]',
          );
          const userEntry: LeaderboardEntry = {
            name: `${playerName} (Échec)`,
            time: 9999,
            guessesCount: guesses.length + 1,
            date: dateStr,
            isUser: true,
          };
          const newBoard = [...currentBoard, userEntry].sort((a, b) => a.time - b.time).slice(0, 7);
          setDailyLeaderboard(newBoard);
          localStorage.setItem(boardKey, JSON.stringify(newBoard));
        }
      } else {
        setStatusMessage({ text: 'Pas tout à fait, réessayez !', type: 'warning' });
      }
    }
  };

  const handleSubmitGuess = () => {
    handleUserGestureAudioTrigger();
    if (selectedWords.length !== 4) return;

    // Identify categories
    const matchingWords = words.filter((item) => selectedWords.includes(item.word));
    const catIndices = matchingWords.map((item) => item.catIndex);

    const sortedSelected = [...selectedWords].sort();
    const isAlreadyGuessed = guesses.some((g) => {
      const sortedG = [...g].sort();
      return JSON.stringify(sortedG) === JSON.stringify(sortedSelected);
    });

    if (isAlreadyGuessed) {
      playSfx(160, 'sawtooth', 0.15);
      setStatusMessage({ text: 'Combinaison déjà essayée !', type: 'warning' });
      setShakingCells(selectedWords);
      setTimeout(() => setShakingCells([]), 600);
      return;
    }

    const newGuesses = [...guesses, selectedWords];
    setGuesses(newGuesses);

    const firstCat = catIndices[0];
    const isCorrect = catIndices.every((c) => c === firstCat);

    if (isCorrect) {
      playSuccessSfx();
      const updatedSolved = [...solvedCats, firstCat];
      setSolvedCats(updatedSolved);
      setSelectedWords([]);

      if (updatedSolved.length === 3) {
        setStatusMessage({
          text: `Vous avez trouvé les 3 premiers groupes ! Quel est le point commun de ces 4 derniers mots ?`,
          type: 'success',
        });
      } else {
        setStatusMessage({
          text: `Bien joué ! C'est le groupe : "${puzzle.cats[firstCat].name}"`,
          type: 'success',
        });
      }

      // Check win
      if (updatedSolved.length === 4) {
        setGameEnded(true);
        setResultStatus('won');
        setTimerRunning(false);
        updateProfileOnGameFinished(true, lives === 4, newGuesses.length);

        confetti({
          particleCount: 180,
          spread: 90,
          origin: { y: 0.55 },
          colors: ['#EF4444', '#3B82F6', '#10B981', '#8B5CF6', '#F59E0B'],
        });

        // If campaign, mark level completed
        if (gameMode === 'campaign') {
          if (!completedLevels.includes(puzzle.id)) {
            const updatedLevels = [...completedLevels, puzzle.id];
            setCompletedLevels(updatedLevels);
            localStorage.setItem('connexions_completed_ids', JSON.stringify(updatedLevels));
          }
        } else {
          // It is a Daily Challenge victory! Register user on today's leaderboard
          const boardKey = `connexions_leaderboard_${dateStr}`;
          const currentBoard: LeaderboardEntry[] = JSON.parse(
            localStorage.getItem(boardKey) || '[]',
          );

          // Inject user run
          const playerTime = timerSeconds;
          const userEntry: LeaderboardEntry = {
            name: `${playerName} (Vous)`,
            time: playerTime,
            guessesCount: newGuesses.length,
            date: dateStr,
            isUser: true,
          };

          const newBoard = [...currentBoard, userEntry];
          newBoard.sort((a, b) => a.time - b.time);

          // Restrict to top 6
          const croppedBoard = newBoard.slice(0, 7);
          setDailyLeaderboard(croppedBoard);
          localStorage.setItem(boardKey, JSON.stringify(croppedBoard));
        }
      }
    } else {
      // Find overlap amount
      const freqMap: { [key: number]: number } = {};
      catIndices.forEach((c) => {
        freqMap[c] = (freqMap[c] || 0) + 1;
      });
      const maxOverlap = Math.max(...Object.values(freqMap));

      const nextLives = lives - 1;
      setLives(nextLives);
      setShakingCells(selectedWords);
      setTimeout(() => setShakingCells([]), 600);

      if (maxOverlap === 3) {
        playOneAwaySfx();
        setStatusMessage({ text: 'Presque ! Un seul mot vous échappe', type: 'warning' });
      } else if (maxOverlap === 2) {
        playFailureSfx();
        setStatusMessage({ text: 'Vous avez trouvé la moitié', type: 'warning' });
      } else {
        playFailureSfx();
        setStatusMessage({ text: 'Vous êtes loin du compte', type: 'error' });
      }

      if (nextLives === 0) {
        setGameEnded(true);
        setResultStatus('lost');
        setTimerRunning(false);
        setSelectedWords([]);
        // We do not force-reveal the remaining categories to prevent any spoiling.
        setStatusMessage({ text: "Fin de partie ! Vous n'avez plus d'essais.", type: 'error' });
        updateProfileOnGameFinished(false, false, newGuesses.length);

        if (gameMode === 'daily') {
          // Register DNF (did not finish) or last place in leaderboard
          const boardKey = `connexions_leaderboard_${dateStr}`;
          const currentBoard: LeaderboardEntry[] = JSON.parse(
            localStorage.getItem(boardKey) || '[]',
          );
          const userEntry: LeaderboardEntry = {
            name: `${playerName} (Échec)`,
            time: 9999,
            guessesCount: newGuesses.length,
            date: dateStr,
            isUser: true,
          };
          const newBoard = [...currentBoard, userEntry].sort((a, b) => a.time - b.time).slice(0, 7);
          setDailyLeaderboard(newBoard);
          localStorage.setItem(boardKey, JSON.stringify(newBoard));
        }
      }
    }
  };

  // Helper to format ticking seconds back to mm:ss format
  const formatTime = (totalSeconds: number) => {
    if (totalSeconds >= 9999) return 'DNF';
    const mins = Math.floor(totalSeconds / 60);
    const secs = totalSeconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  // Each chapter gets a consistent color mood (orange/green/blue/purple, cycling every 4
  // chapters) applied to its ambient zone backgrounds, matching its card accent.
  const getChapterMoodClass = (chapterId: number | null | undefined): string => {
    const moods = ['mood-orange', 'mood-green', 'mood-blue', 'mood-purple'];
    if (!chapterId) return moods[0];
    return moods[(chapterId - 1) % moods.length];
  };

  // Same per-chapter accent as getChapterMoodClass, as Tailwind classes for
  // foreground elements (selected cells, chapter badge) rather than zone backgrounds.
  const getChapterAccent = (chapterId: number | null | undefined) => {
    const accents = [
      { bg: 'bg-noir-orange', text: 'text-noir-orange', textOn: 'text-noir-bg' },
      { bg: 'bg-noir-green', text: 'text-noir-green', textOn: 'text-noir-bg' },
      { bg: 'bg-noir-blue', text: 'text-noir-blue', textOn: 'text-noir-text' },
      { bg: 'bg-noir-purple', text: 'text-noir-purple', textOn: 'text-noir-text' },
    ];
    const idx = chapterId ? (chapterId - 1) % accents.length : 0;
    return accents[idx];
  };

  const getDifficultyColorStyles = (diff: 'easy' | 'medium' | 'hard' | 'tricky') => {
    switch (diff) {
      case 'easy':
        return { bg: 'bg-noir-orange', border: 'border-noir-orange', text: 'text-noir-bg' };
      case 'medium':
        return { bg: 'bg-noir-green', border: 'border-noir-green', text: 'text-noir-bg' };
      case 'hard':
        return { bg: 'bg-noir-blue', border: 'border-noir-blue', text: 'text-noir-text' };
      case 'tricky':
        return { bg: 'bg-noir-purple', border: 'border-noir-purple', text: 'text-noir-text' };
    }
  };

  const getDifficultyTitle = (diff: 'easy' | 'medium' | 'hard' | 'tricky') => {
    switch (diff) {
      case 'easy':
        return 'Thème Facile';
      case 'medium':
        return 'Thème Moyen';
      case 'hard':
        return 'Thème Difficile';
      case 'tricky':
        return 'Thème Cruel';
    }
  };

  // Get active items in current gameboard (unsolved words)
  const getActiveWordItems = () => {
    return words.filter((item) => !solvedCats.includes(item.catIndex));
  };

  const handleRequestHint = () => {
    handleUserGestureAudioTrigger();
    if (!hintAvailable || gameEnded) return;

    playSfx(300, 'triangle', 0.2);

    const unsolvedIndices = [0, 1, 2, 3].filter((idx) => !solvedCats.includes(idx));
    if (!unsolvedIndices.length) return;

    const chosenCatIndex = unsolvedIndices[Math.floor(Math.random() * unsolvedIndices.length)];
    const cat = puzzle.cats[chosenCatIndex];

    const hintPool = [
      `Le mot "${cat.words[0]}" fait partie d'un groupe de niveau "${getDifficultyTitle(cat.difficulty).split(' ')[1]}".`,
      `Il y a un thème en lien direct avec : "${cat.name.split(' ')[0]}...".`,
      `Le mot "${cat.words[Math.floor(Math.random() * 4)]}" est relié à la catégorie "${cat.name}".`,
    ];

    setHintText(hintPool[Math.floor(Math.random() * hintPool.length)]);
    setHintAvailable(false);
  };

  // Resets progression
  const handleResetProgressConfirm = () => {
    if (
      window.confirm(
        'Voulez-vous supprimer votre historique de jeu, vos statistiques et vos niveaux terminés ?',
      )
    ) {
      playSfx(100, 'sawtooth', 0.4);
      localStorage.clear();
      setCompletedLevels([]);
      setActivePuzzleIndex(0);
      setGameMode('campaign');
      setPlayerName('Joueur Anonyme');
      setStatusMessage({ text: 'Progression effacée !', type: 'info' });
    }
  };

  // Share score generator
  const handleShareScoreCopy = () => {
    playSfx(500, 'sine', 0.12);

    let rowsString = '';
    guesses.forEach((g) => {
      const rowEmojis = g.map((word) => {
        let diff: any = 'easy';
        puzzle.cats.forEach((c) => {
          if (c.words.includes(word)) diff = c.difficulty;
        });

        switch (diff) {
          case 'easy':
            return '🟨';
          case 'medium':
            return '🟩';
          case 'hard':
            return '🟦';
          case 'tricky':
            return '🟪';
          default:
            return '⬜';
        }
      });
      rowsString += rowEmojis.join('') + '\n';
    });

    const header =
      gameMode === 'campaign'
        ? `Connexions de Mots • Chapitre ${Math.ceil(puzzle.id / 5)} - Niveau ${((puzzle.id - 1) % 5) + 1}\n`
        : `Connexions de Mots • Défi du Jour du ${dateStr}\n`;

    const stats =
      resultStatus === 'won'
        ? `Résolu en ${guesses.length} essai(s) ! 🏆 ${gameMode === 'daily' ? `Temps : ${formatTime(timerSeconds)}` : ''}`
        : `Défaite honorable sur ce niveau d'élite. 🧠`;

    const shareText = `${header}${rowsString}${stats}\nJouez sur Connexions de Mots !`;

    navigator.clipboard
      .writeText(shareText)
      .then(() => {
        setStatusMessage({ text: 'Score copié dans le presse-papier !', type: 'success' });
      })
      .catch(() => {
        setStatusMessage({ text: 'Erreur lors de la copie du score.', type: 'error' });
      });
  };

  const enterGame = (mode: 'campaign' | 'daily') => {
    playSfx(320, 'sine', 0.12);
    setGameMode(mode);
    setShowHomeGate(false);
    // First real user gesture on the page: reliably unlocks the Web Audio context.
    handleUserGestureAudioTrigger();
  };

  if (showHomeGate) {
    return (
      <div className="min-h-screen bg-noir-bg text-noir-text flex flex-col items-center justify-center px-6 font-ui">
        <motion.div
          initial={{ opacity: 0, y: 12 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.4, ease: 'easeOut' }}
          className="w-full max-w-sm flex flex-col items-center text-center"
        >
          <div className="flex items-center gap-1.5 mb-3">
            <span className="w-2.5 h-2.5 rounded-sm bg-noir-orange" />
            <span className="w-2.5 h-2.5 rounded-sm bg-noir-green" />
            <span className="w-2.5 h-2.5 rounded-sm bg-noir-blue" />
            <span className="w-2.5 h-2.5 rounded-sm bg-noir-purple" />
          </div>

          <h1 className="font-display font-bold text-5xl sm:text-6xl tracking-tight text-noir-text">
            CONNEXIONS
          </h1>
          <p className="font-ui font-normal text-sm text-noir-muted mt-3 mb-10">
            Trouvez les 4 groupes de mots cachés dans la grille.
          </p>

          <button
            onClick={() => enterGame('campaign')}
            className="w-full py-4 rounded-lg bg-noir-orange text-noir-bg font-ui font-bold text-sm uppercase tracking-wide transition-transform active:scale-95 cursor-pointer shadow-lg shadow-noir-orange/20"
          >
            Jouer
          </button>

          <div className="w-full flex gap-3 mt-3">
            <button
              onClick={() => enterGame('campaign')}
              className="flex-1 py-3.5 rounded-lg bg-noir-surface border border-noir-border text-noir-text font-ui font-bold text-xs uppercase tracking-wide flex items-center justify-center gap-1.5 transition-colors hover:bg-noir-border active:scale-95 cursor-pointer"
            >
              <Layers className="w-3.5 h-3.5" />
              Campagne
            </button>
            <button
              onClick={() => enterGame('daily')}
              className="flex-1 py-3.5 rounded-lg bg-noir-surface border border-noir-border text-noir-text font-ui font-bold text-xs uppercase tracking-wide flex items-center justify-center gap-1.5 transition-colors hover:bg-noir-border active:scale-95 cursor-pointer"
            >
              <Calendar className="w-3.5 h-3.5" />
              Défi du jour
            </button>
          </div>
        </motion.div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F6F5F0] text-neutral-900 pb-16 flex flex-col items-center">
      {/* 1. Global Navigation Bar Header (dark/geometric direction) */}
      <nav className="w-full bg-noir-bg border-b border-noir-border px-4 py-3 sticky top-0 z-40 font-ui">
        <div className="max-w-6xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-3">
          {/* Logo brand & profile */}
          <div className="flex items-center gap-3 w-full sm:w-auto justify-between sm:justify-start">
            <div
              className="flex items-center gap-2 cursor-pointer"
              onClick={() => {
                playSfx(280, 'sine', 0.1);
                setShowHomeGate(true);
              }}
              title="Retour à l'écran titre"
            >
              <div className="bg-noir-orange text-noir-bg p-1.5 rounded-lg">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <span className="font-display font-bold text-lg tracking-tight text-noir-text hover:opacity-80 cursor-pointer">
                  Connexions
                </span>
                <span className="text-[10px] ml-1 bg-noir-surface border border-noir-border text-noir-muted rounded-md px-1 py-0.5 font-ui uppercase">
                  v2.0
                </span>
              </div>
            </div>

            {/* Interactive Portrait Profil Trigger & Auth Button */}
            <div className="flex items-center gap-2 shrink-0">
              <button
                onClick={() => {
                  playSfx(380, 'sine', 0.1);
                  setShowProfile(true);
                }}
                className="flex items-center gap-1.5 bg-noir-surface hover:bg-noir-border border border-noir-border px-2.5 py-1.5 rounded-full text-xs font-semibold text-noir-text transition-all active:scale-95 cursor-pointer shrink-0"
                title="Ouvrir mon Espace Profil"
              >
                <span className="text-sm select-none" role="img" aria-label="avatar">
                  {profile.avatar}
                </span>
                <span className="truncate max-w-20 sm:max-w-28 text-noir-text">{profile.name}</span>
              </button>

              {!currentUser ? (
                <button
                  onClick={() => {
                    playSfx(400, 'sine', 0.1);
                    setShowAuthModal(true);
                  }}
                  className="flex items-center gap-1 bg-noir-orange hover:opacity-90 text-noir-bg px-2.5 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all active:scale-95 cursor-pointer shrink-0"
                  title="Sauvegardez vos progrès"
                >
                  <LogIn className="w-3 h-3" />
                  <span>Connexion</span>
                </button>
              ) : (
                <span className="text-[9px] bg-noir-green/15 text-noir-green border border-noir-green/30 rounded-full px-2 py-1 font-ui uppercase font-semibold shrink-0">
                  En Ligne
                </span>
              )}
            </div>
          </div>

          {/* Audio synthezisers controls & settings button row */}
          <div className="flex items-center gap-2 w-full sm:w-auto justify-end flex-wrap sm:flex-nowrap">
            {/* Global Campaign Hearts Display */}
            <div
              className="flex items-center gap-1.5 bg-noir-surface border border-noir-border px-2.5 py-1.5 rounded-xl text-xs font-semibold select-none shrink-0"
              title="Vos cœurs de campagne (Illimités)"
            >
              <span className="text-[10px] text-noir-muted uppercase font-ui tracking-wider font-bold hidden xs:inline">
                Cœurs :
              </span>
              <div className="flex items-center gap-1.5 text-rose-400 animate-pulse font-bold font-ui">
                <Heart className="w-4 h-4 text-rose-400 fill-rose-400" />
                <span>Illimités (∞)</span>
              </div>
            </div>

            {/* Ambient Music Button */}
            <button
              onClick={() => setMusicEnabled(!musicEnabled)}
              className={`flex items-center gap-1.5 py-1.5 px-3 rounded-xl border text-xs font-semibold cursor-pointer transition-all duration-150 ${
                musicEnabled
                  ? 'bg-noir-orange/15 text-noir-orange border-noir-orange font-bold'
                  : 'bg-noir-surface text-noir-muted border-noir-border hover:bg-noir-border'
              }`}
              title={
                musicEnabled
                  ? "Désactiver la musique d'ambiance"
                  : "Musique d'ambiance lofi interactive"
              }
            >
              <Music
                className={`w-3.5 h-3.5 ${musicEnabled ? 'animate-spin' : ''}`}
                style={{ animationDuration: '6s' }}
              />
              <span>Musique</span>
              <span
                className={`w-1.5 h-1.5 rounded-full ${musicEnabled ? 'bg-noir-orange' : 'bg-noir-border'}`}
              />
            </button>

            {/* Sound Effects toggle */}
            <button
              onClick={() => {
                const n = !soundEffectsEnabled;
                setSoundEffectsEnabled(n);
                localStorage.setItem('connexions_sfx_enabled', n ? 'true' : 'false');
                playSfx(440, 'sine', 0.1);
              }}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                soundEffectsEnabled
                  ? 'bg-noir-surface border-noir-border text-noir-text hover:bg-noir-border'
                  : 'bg-noir-surface/50 border-noir-border text-noir-muted'
              }`}
              title={
                soundEffectsEnabled ? 'Couper les effets sonores' : 'Activer les effets sonores'
              }
            >
              {soundEffectsEnabled ? (
                <Volume2 className="w-4.5 h-4.5" />
              ) : (
                <VolumeX className="w-4.5 h-4.5" />
              )}
            </button>

            {/* Rules Trigger */}
            <button
              onClick={() => setShowRules(true)}
              className="p-2 bg-noir-surface border border-noir-border rounded-xl text-noir-text hover:bg-noir-border transition-all cursor-pointer"
              title="Règles du jeu"
            >
              <HelpCircle className="w-4.5 h-4.5" />
            </button>

            {/* Sidebar toggle for word definitions */}
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className={`p-2 rounded-xl border transition-all cursor-pointer flex items-center gap-1 ${
                isSidebarOpen
                  ? 'bg-noir-orange text-noir-bg border-transparent font-bold'
                  : 'bg-noir-surface text-noir-text border-noir-border hover:bg-noir-border'
              }`}
              title="Ouvrir le dictionnaire"
            >
              <BookOpen className="w-4.5 h-4.5" />
              <span className="text-xs font-bold hidden md:inline">Dictionnaire</span>
            </button>
          </div>
        </div>
      </nav>

      {/* 2. Main content block - flex layout supporting the side dictionary nicely */}
      <div className="w-full max-w-[100rem] mx-auto px-4 mt-6 flex flex-col lg:flex-row gap-8 items-start relative justify-center">
        {/* Play game section */}
        <div className="w-full lg:max-w-4xl xl:max-w-6xl mx-auto flex flex-col items-center bg-[#0A0A0A] rounded-2xl p-4 sm:p-6">
          {/* Mode Switch Pills */}
          <div className="bg-[#E5E4DE] p-1 rounded-2xl flex w-full max-w-sm mb-6 border border-neutral-300/70 shadow-xs">
            <button
              onClick={() => {
                setGameMode('campaign');
                playSfx(280, 'sine', 0.1);
              }}
              className={`flex-1 py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-extrabold tracking-wide transition-all duration-200 cursor-pointer ${
                gameMode === 'campaign'
                  ? 'bg-neutral-900 text-white shadow-md'
                  : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200'
              }`}
            >
              <Layers className="w-4 h-4" />
              <span>Campagne (25 Niveaux)</span>
            </button>

            <button
              onClick={() => {
                setGameMode('daily');
                playSfx(380, 'sine', 0.1);
              }}
              className={`flex-1 py-3 px-3 rounded-xl flex items-center justify-center gap-1.5 text-xs font-extrabold tracking-wide transition-all duration-200 cursor-pointer ${
                gameMode === 'daily'
                  ? 'bg-neutral-900 text-white shadow-md'
                  : 'text-neutral-600 hover:text-neutral-900 hover:bg-neutral-200'
              }`}
            >
              <Calendar className="w-4 h-4" />
              <span>Le Défi du Jour</span>
            </button>
          </div>

          {/* Dynamic mode interface */}
          {/* eslint-disable-next-line no-constant-condition -- hearts-blocking screen is disabled while campaign lives are unlimited (see line ~1072) */}
          {gameMode === 'campaign' && false ? (
            /* BLOCKED NO HEARTS SCREEN */
            <motion.div
              initial={{ opacity: 0, scale: 0.98 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full bg-white border border-rose-225 rounded-3xl p-8 shadow-md text-center flex flex-col items-center"
            >
              <div className="bg-rose-100 text-rose-600 p-4 rounded-full mb-4">
                <Heart className="w-12 h-12 text-rose-600 fill-rose-600 animate-pulse" />
              </div>
              <span className="text-[10px] font-mono uppercase bg-rose-600 text-white px-2.5 py-0.5 rounded-full font-bold mb-2">
                🔒 Accès Bloqué
              </span>
              <h2 className="font-serif font-black text-2xl text-neutral-900 leading-tight">
                Épuisement des Cœurs Globaux !
              </h2>
              <p className="text-neutral-600 text-xs mt-3 italic max-w-md">
                Toutes vos forces de campagne littéraire se sont évanouies. Vous devez attendre pour
                que vos cœurs se régénèrent afin de repartir à l'écriture.
              </p>

              <div className="mt-6 bg-rose-50 border border-rose-150 rounded-2xl p-5 w-full max-w-sm flex flex-col items-center gap-3">
                <div className="flex items-center gap-2">
                  <span className="text-xs text-neutral-600 font-bold font-mono">Statut :</span>
                  <span className="text-[10.5px] uppercase font-mono tracking-wider font-extrabold text-rose-600 animate-pulse">
                    En recharge...
                  </span>
                </div>

                <div className="flex gap-1.5">
                  {[1, 2, 3].map((hIdx) => (
                    <Heart key={hIdx} className="w-6 h-6 text-neutral-300 fill-neutral-200" />
                  ))}
                </div>

                <div className="text-sm font-mono mt-2 text-neutral-700 font-bold">
                  Prochain cœur dans :{' '}
                  <span className="text-rose-600 font-black animate-pulse text-lg">
                    {getRegenCountdown()}
                  </span>
                </div>
              </div>

              <div className="mt-8 flex flex-col items-center gap-3 w-full">
                <p className="text-[11px] text-neutral-500 font-semibold">
                  💡 Astuce : En attendant la régénération, vous pouvez relever le{' '}
                  <strong>Défi du Jour</strong> qui n'exige aucun cœur de campagne !
                </p>
                <button
                  onClick={() => {
                    setGameMode('daily');
                    playSfx(380, 'sine', 0.1);
                  }}
                  className="py-3 px-6 bg-neutral-900 hover:bg-black text-amber-300 font-bold rounded-2xl text-xs sm:text-sm flex items-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
                >
                  <Calendar className="w-4 h-4" />
                  Jouer au Défi du Jour
                </button>
              </div>
            </motion.div>
          ) : gameMode === 'campaign' ? (
            /* CAMPAIGN MODE SECTION */
            <div className="w-full flex flex-col items-center">
              {chapterFinishedSuccess !== null ? (
                /* CHAPTER VICTORY SCREEN WITH STARS AND UNLOCKED SKINS */
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="w-full bg-[#FAFDF5] border border-emerald-500 rounded-3xl p-8 shadow-md text-center flex flex-col items-center relative overflow-hidden"
                >
                  <div className="absolute top-0 right-0 w-28 h-28 bg-emerald-500/10 rounded-full blur-2xl pointer-events-none" />
                  <div className="absolute bottom-0 left-0 w-28 h-28 bg-amber-500/10 rounded-full blur-2xl pointer-events-none" />

                  <div className="bg-emerald-100 text-emerald-600 p-4 rounded-full mb-4 animate-bounce">
                    <Crown className="w-12 h-12 text-emerald-600" />
                  </div>

                  <span className="text-[10px] font-mono tracking-widest uppercase bg-emerald-600 text-white px-3 py-1 rounded-full font-black mb-3">
                    🏆 Chapitre Complété !
                  </span>

                  <h2 className="font-serif font-black text-3xl text-neutral-900 leading-tight font-serif">
                    {CHAPTERS.find((c) => c.id === chapterFinishedSuccess)?.name?.split(' : ')[1] ||
                      `Chapitre ${chapterFinishedSuccess}`}
                  </h2>

                  <p className="text-neutral-600 text-xs mt-3 italic max-w-md">
                    "Une œuvre accomplie avec prestance et intelligence." Vos succès ont été validés
                    définitivement.
                  </p>

                  {/* Stars summary */}
                  {(() => {
                    const chapterPuzzles = PUZZLES.filter(
                      (p) => p.chapterId === chapterFinishedSuccess,
                    );
                    const chapterStarsWon = chapterPuzzles.reduce(
                      (acc, p) => acc + (profile.validatedStars[p.id] || 0),
                      0,
                    );

                    return (
                      <div className="mt-6 bg-white border border-neutral-300 rounded-2xl p-6 w-full max-w-md flex flex-col items-center shadow-xs">
                        <span className="text-[10px] font-mono text-neutral-400 uppercase font-black tracking-widest">
                          Étoiles Validées
                        </span>
                        <div className="flex items-center gap-1.5 mt-2">
                          <span className="font-serif text-3xl font-black text-neutral-900">
                            {chapterStarsWon}
                          </span>
                          <span className="text-amber-500 text-3xl">★</span>
                          <span className="font-serif text-xl font-bold text-neutral-400">
                            / 15
                          </span>
                        </div>

                        <div className="grid grid-cols-5 gap-2 w-full mt-4 border-t border-neutral-150 pt-4">
                          {chapterPuzzles.map((p) => {
                            const stars = profile.validatedStars[p.id] || 0;
                            return (
                              <div
                                key={p.id}
                                className="flex flex-col items-center bg-neutral-50 border border-neutral-200 rounded-lg p-1.5"
                              >
                                <span className="text-[8px] font-mono text-neutral-500 font-bold">
                                  Niv. {p.levelId}
                                </span>
                                <div className="flex gap-0.5 mt-1 animate-pulse">
                                  {[1, 2, 3].map((sIdx) => (
                                    <span key={sIdx} className="text-[10px] text-amber-500">
                                      {sIdx <= stars ? '★' : '☆'}
                                    </span>
                                  ))}
                                </div>
                              </div>
                            );
                          })}
                        </div>
                      </div>
                    );
                  })()}

                  {/* Rewards unlocked list */}
                  <div className="mt-6 w-full max-w-md bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-2xl p-5 text-left">
                    <div className="flex items-center gap-1.5 mb-2.5">
                      <Sparkles className="w-5 h-5 text-amber-600 animate-pulse" />
                      <span className="text-xs font-mono font-black text-amber-950 uppercase tracking-widest">
                        Skins de Grille :
                      </span>
                    </div>
                    <div className="space-y-2">
                      {[
                        {
                          stars: 5,
                          name: 'Thème Encre de Minuit 🌌',
                          state: currentTotalStars >= 5,
                        },
                        {
                          stars: 15,
                          name: 'Thème Café Littéraire ☕',
                          state: currentTotalStars >= 15,
                        },
                        {
                          stars: 30,
                          name: 'Thème Jardin Émeraude 🌿',
                          state: currentTotalStars >= 30,
                        },
                        {
                          stars: 45,
                          name: 'Thème Plume Impériale 🪶',
                          state: currentTotalStars >= 45,
                        },
                      ].map((r, rIdx) => (
                        <div
                          key={rIdx}
                          className="flex items-center justify-between text-xs font-semibold"
                        >
                          <span
                            className={
                              r.state
                                ? 'text-neutral-800 font-bold'
                                : 'text-neutral-400 line-through'
                            }
                          >
                            {r.name}
                          </span>
                          <span
                            className={`px-2 py-0.5 rounded-md text-[9px] font-mono font-bold uppercase ${
                              r.state
                                ? 'bg-amber-100 text-amber-800 border border-amber-300'
                                : 'bg-neutral-100 text-neutral-400'
                            }`}
                          >
                            {r.state ? 'Débloqué' : `Requis : ${r.stars} ★`}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Continue button */}
                  <button
                    onClick={() => {
                      playSfx(420, 'sine', 0.1);
                      setChapterFinishedSuccess(null);
                      setSelectedCampaignChapterId(null);
                      localStorage.removeItem('connexions_selected_chapter');
                      setSelectedCampaignLevelId(null);
                      localStorage.removeItem('connexions_selected_level');
                    }}
                    className="mt-8 py-3.5 px-8 bg-emerald-600 hover:bg-emerald-700 text-white font-bold rounded-2xl text-sm flex items-center gap-1.5 transition-all shadow-md active:scale-95 cursor-pointer"
                  >
                    <span>Continuer l'aventure</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </motion.div>
              ) : selectedCampaignChapterId === null ? (
                /* 1. CHAPTERS SELECTION DASHBOARD */
                <div className="zone-chapters w-full flex flex-col items-center animate-fadeIn font-ui">
                  <div className="bg-noir-surface border border-noir-border rounded-lg p-5 w-full shadow-sm text-center mb-6 relative overflow-hidden flex flex-col md:flex-row items-center justify-between gap-4">
                    <div className="text-center md:text-left">
                      <span className="text-[10px] font-ui uppercase bg-noir-orange text-noir-bg px-2.5 py-0.5 rounded-md font-bold mb-1.5 inline-block tracking-wider">
                        La Campagne Littéraire
                      </span>
                      <h2 className="font-display font-bold text-2xl text-noir-text mt-1">
                        Choisissez votre Chapitre
                      </h2>
                      <p className="text-noir-muted text-xs mt-1 max-w-sm mx-auto">
                        Parcourez 5 chapitres thématiques de difficulté croissante. Réussissez
                        chaque niveau pour débloquer le suivant !
                      </p>
                    </div>

                    {/* Total Stars Counter */}
                    <div className="flex items-center gap-2 bg-noir-bg border border-noir-border px-4 py-2.5 rounded-lg shrink-0 font-bold select-none hover:scale-102 transition-all">
                      <Star className="w-5 h-5 text-noir-orange fill-noir-orange animate-pulse" />
                      <div className="text-left font-ui">
                        <span className="text-lg font-bold text-noir-text">
                          {currentTotalStars}
                        </span>
                        <span className="text-xs text-noir-muted"> / 75 🌟</span>
                        <div className="text-[8px] uppercase font-ui tracking-widest text-noir-orange font-bold leading-none mt-0.5">
                          Étoiles totales
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 w-full">
                    {CHAPTERS.map((ch) => {
                      // Chapter statistics
                      const chPuzzles = PUZZLES.filter((p) => p.chapterId === ch.id);
                      const solvedCount = chPuzzles.filter((p) =>
                        completedLevels.includes(p.id),
                      ).length;
                      const isChapterCompleted = solvedCount === 5;

                      // Calculate levels unlocked count
                      const unlockedCount = chPuzzles.filter((p) => {
                        if (p.levelId === 1) return true;
                        const prevP = chPuzzles.find((item) => item.levelId === p.levelId - 1);
                        return prevP && completedLevels.includes(prevP.id);
                      }).length;

                      // Chapter visual identifiers
                      const chIcons = ['📚', '🍇', '🎨', '🌌', '👑'];
                      const currentEmoji = chIcons[ch.id - 1] || '📖';

                      // Accent color cycles through the 4 category accents per chapter
                      const chapterAccents = [
                        {
                          text: 'text-noir-orange',
                          bg: 'bg-noir-orange',
                          tint: 'bg-noir-orange/15',
                          border: 'hover:border-noir-orange',
                        },
                        {
                          text: 'text-noir-green',
                          bg: 'bg-noir-green',
                          tint: 'bg-noir-green/15',
                          border: 'hover:border-noir-green',
                        },
                        {
                          text: 'text-noir-blue',
                          bg: 'bg-noir-blue',
                          tint: 'bg-noir-blue/15',
                          border: 'hover:border-noir-blue',
                        },
                        {
                          text: 'text-noir-purple',
                          bg: 'bg-noir-purple',
                          tint: 'bg-noir-purple/15',
                          border: 'hover:border-noir-purple',
                        },
                      ];
                      const accent = chapterAccents[(ch.id - 1) % chapterAccents.length];

                      return (
                        <div
                          key={ch.id}
                          onClick={() => {
                            playSfx(240 + ch.id * 30, 'sine', 0.1);
                            setSelectedCampaignChapterId(ch.id);
                            localStorage.setItem('connexions_selected_chapter', ch.id.toString());
                          }}
                          className={`bg-noir-surface border border-noir-border ${accent.border} rounded-lg p-5 text-left transition-all duration-200 cursor-pointer group hover:-translate-y-0.5 flex flex-col justify-between`}
                        >
                          <div>
                            <div className="flex items-start gap-4">
                              <span
                                className={`text-3xl p-3 ${accent.tint} rounded-lg transition-colors shrink-0`}
                              >
                                {currentEmoji}
                              </span>
                              <div className="min-w-0">
                                <span className="text-[10px] uppercase font-ui text-noir-muted font-bold tracking-widest">
                                  Chapitre {ch.id}
                                </span>
                                <h3 className="font-display text-base font-bold text-noir-text transition-colors leading-tight mt-0.5">
                                  {ch.name.split(' : ')[1]}
                                </h3>
                                <p className="text-[11px] text-noir-muted mt-1 line-clamp-2 leading-relaxed">
                                  {ch.description}
                                </p>
                              </div>
                            </div>
                          </div>

                          {/* Progression Status Bar */}
                          <div className="mt-5 pt-4 border-t border-noir-border">
                            <div className="flex justify-between items-center text-[10px] font-ui mb-1.5 font-bold text-noir-muted">
                              <span>Progression :</span>
                              <span
                                className={
                                  isChapterCompleted ? 'text-noir-green' : 'text-noir-text'
                                }
                              >
                                {solvedCount} / 5 résolus {isChapterCompleted ? '🏆' : ''}
                              </span>
                            </div>
                            <div className="w-full bg-noir-bg h-1.5 rounded-full overflow-hidden">
                              <div
                                className={`h-full rounded-full transition-all duration-500 ${isChapterCompleted ? 'bg-noir-green' : accent.bg}`}
                                style={{ width: `${(solvedCount / 5) * 100}%` }}
                              />
                            </div>
                            <div className="mt-2.5 flex justify-between items-center text-[9px] font-ui text-noir-muted font-bold">
                              <span>Débloqués : {unlockedCount} / 5</span>
                              <span
                                className={`${accent.text} font-bold group-hover:underline uppercase tracking-wide`}
                              >
                                Ouvrir →
                              </span>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              ) : (
                /* 2. SPECIFIC CHAPTER CHOSEN: DETAIL VIEWER WITH LEVELS SELECTOR */
                <div
                  className={`zone-chapter-detail ${getChapterMoodClass(selectedCampaignChapterId)} w-full flex flex-col items-center font-ui`}
                >
                  {(() => {
                    const ch = CHAPTERS.find((idx) => idx.id === selectedCampaignChapterId)!;
                    const chPuzzles = PUZZLES.filter(
                      (p) => p.chapterId === selectedCampaignChapterId,
                    );
                    const solvedCount = chPuzzles.filter((p) =>
                      completedLevels.includes(p.id),
                    ).length;
                    const chIcons = ['📚', '🍇', '🎨', '🌌', '👑'];
                    const currentEmoji = chIcons[ch.id - 1] || '📖';
                    const chapterAccents = [
                      { text: 'text-noir-orange', bg: 'bg-noir-orange', tint: 'bg-noir-orange/15' },
                      { text: 'text-noir-green', bg: 'bg-noir-green', tint: 'bg-noir-green/15' },
                      { text: 'text-noir-blue', bg: 'bg-noir-blue', tint: 'bg-noir-blue/15' },
                      { text: 'text-noir-purple', bg: 'bg-noir-purple', tint: 'bg-noir-purple/15' },
                    ];
                    const accent = chapterAccents[(ch.id - 1) % chapterAccents.length];

                    return (
                      <div className="bg-noir-surface border border-noir-border rounded-lg p-5 w-full shadow-sm text-center">
                        <div className="flex justify-between items-center mb-4">
                          <button
                            onClick={() => {
                              playSfx(180, 'sine', 0.1);
                              setSelectedCampaignChapterId(null);
                              localStorage.removeItem('connexions_selected_chapter');
                              setSelectedCampaignLevelId(null);
                              localStorage.removeItem('connexions_selected_level');
                            }}
                            className="py-1.5 px-3.5 bg-noir-bg hover:bg-noir-border border border-noir-border text-noir-text font-bold text-[11px] rounded-md transition-all cursor-pointer flex items-center gap-1"
                          >
                            ← Retour aux chapitres
                          </button>
                          <span className="text-[10px] font-ui text-noir-muted font-bold uppercase tracking-wider">
                            Chapitre {ch.id} / 5
                          </span>
                        </div>

                        <div className="flex flex-col sm:flex-row items-center sm:items-start text-center sm:text-left gap-4 mt-2 border-b border-noir-border pb-5 mb-5">
                          <span
                            className={`text-4xl p-3 ${accent.tint} rounded-lg shrink-0 select-none`}
                          >
                            {currentEmoji}
                          </span>
                          <div className="flex-1 min-w-0">
                            <span className="text-[9px] font-ui uppercase text-noir-muted font-bold tracking-widest block">
                              Aventure Littéraire
                            </span>
                            <h2 className="font-display font-bold text-2xl text-noir-text leading-tight mt-0.5">
                              {ch.name.split(' : ')[1]}
                            </h2>
                            <p className="text-noir-muted text-xs mt-1.5 max-w-xl">
                              {ch.description}
                            </p>
                          </div>
                        </div>

                        {/* Chapter level grid selection */}
                        <div className="bg-noir-bg border border-noir-border rounded-lg p-4">
                          <div className="flex justify-between items-center mb-3">
                            <h3 className="text-[10px] font-ui tracking-wider text-noir-muted uppercase font-bold">
                              Sélectionnez une Grille :
                            </h3>
                            {solvedCount < 5 && (
                              <span className="text-[9.5px] font-ui text-rose-400 bg-rose-500/10 px-2.5 py-0.5 border border-rose-500/25 rounded-md font-bold">
                                🔒 Résolvez chaque niveau pour débloquer le suivant
                              </span>
                            )}
                          </div>

                          <div className="grid grid-cols-1 sm:grid-cols-5 gap-3">
                            {chPuzzles.map((p, pIdx) => {
                              const isCompleted = isLevelCompleted(p.id);
                              const isActive = selectedCampaignLevelId === p.id;
                              const isBoss = p.levelId === 5;
                              const prevP = chPuzzles.find(
                                (item) => item.levelId === p.levelId - 1,
                              );
                              const isLocked =
                                p.levelId > 1 && (!prevP || !isLevelCompleted(prevP.id));
                              const levelStars =
                                (profile.validatedStars || {})[p.id] ||
                                (profile.currentChapterStars || {})[p.id] ||
                                0;

                              return (
                                <button
                                  key={p.id}
                                  onClick={() => {
                                    if (isLocked) {
                                      playSfx(140, 'sawtooth', 0.12);
                                      setStatusMessage({
                                        text: "🔒 Terminez d'abord le niveau précédent de ce chapitre pour débloquer cette grille !",
                                        type: 'warning',
                                      });
                                      return;
                                    }
                                    playSfx(340 + pIdx * 30, 'sine', 0.08);
                                    setActivePuzzleIndex(
                                      PUZZLES.findIndex((item) => item.id === p.id),
                                    );
                                    setSelectedCampaignLevelId(p.id);
                                    localStorage.setItem(
                                      'connexions_selected_level',
                                      p.id.toString(),
                                    );
                                    setTimeout(() => {
                                      const el =
                                        document.getElementById('active-level-board') ||
                                        document.getElementById('victory-board');
                                      if (el) {
                                        el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                      }
                                    }, 100);
                                  }}
                                  className={`py-3 px-2 rounded-lg relative border font-bold transition-all duration-150 flex flex-col items-center justify-center gap-1 min-h-[105px] ${
                                    isLocked
                                      ? 'bg-noir-surface text-noir-muted border-noir-border cursor-not-allowed opacity-50'
                                      : isActive
                                        ? `${accent.bg} text-noir-bg border-transparent scale-105`
                                        : isCompleted
                                          ? 'bg-noir-surface text-noir-text border-noir-green hover:-translate-y-0.5 cursor-pointer'
                                          : 'bg-noir-surface text-noir-text border-noir-border hover:border-noir-muted hover:-translate-y-0.5 cursor-pointer'
                                  }`}
                                >
                                  <span className="text-[9px] font-bold block uppercase tracking-wider opacity-75">
                                    Niveau {p.levelId}
                                  </span>

                                  <span className="font-display text-[11px] font-bold px-1 text-center line-clamp-1 max-w-full mb-0.5">
                                    {p.title}
                                  </span>

                                  {isLocked ? (
                                    <Lock className="w-3.5 h-3.5 text-noir-muted" />
                                  ) : isBoss ? (
                                    <div className="flex items-center gap-0.5">
                                      <span
                                        className={`text-[12px] ${isActive ? 'animate-bounce' : ''}`}
                                        title="Boss du Chapitre !"
                                      >
                                        💀
                                      </span>
                                      {isCompleted && (
                                        <Check
                                          className={`w-3.5 h-3.5 font-bold ${isActive ? 'text-noir-bg' : 'text-noir-green'}`}
                                        />
                                      )}
                                    </div>
                                  ) : isCompleted ? (
                                    <Check
                                      className={`w-4 h-4 ${isActive ? 'text-noir-bg' : 'text-noir-green'}`}
                                    />
                                  ) : (
                                    <Play
                                      className={`w-3.5 h-3.5 ${isActive ? 'text-noir-bg' : 'text-noir-muted'}`}
                                    />
                                  )}

                                  {/* Render level stars */}
                                  {!isLocked && levelStars > 0 && (
                                    <div className="flex gap-0.5 mt-1 scale-90 translate-y-0.5">
                                      {[1, 2, 3].map((sIndex) => (
                                        <span
                                          key={sIndex}
                                          className={`text-[10px] select-none ${isActive ? 'text-noir-bg' : 'text-noir-orange'}`}
                                        >
                                          {sIndex <= levelStars ? '★' : '☆'}
                                        </span>
                                      ))}
                                    </div>
                                  )}

                                  {isBoss && !isLocked && (
                                    <div className="absolute -top-1.5 -right-1 bg-noir-orange text-noir-bg text-[8px] px-1 py-[1px] rounded-md font-ui uppercase tracking-widest font-bold">
                                      Cruel
                                    </div>
                                  )}
                                </button>
                              );
                            })}
                          </div>
                        </div>

                        {/* Fast chapter swap navigation row */}
                        <div className="flex items-center justify-between mt-5 border-t border-noir-border pt-4 text-xs font-semibold text-noir-muted w-full mb-1">
                          <button
                            disabled={ch.id === 1}
                            onClick={() => {
                              playSfx(200, 'sine', 0.1);
                              setSelectedCampaignChapterId(ch.id - 1);
                              localStorage.setItem(
                                'connexions_selected_chapter',
                                (ch.id - 1).toString(),
                              );
                              const targetIdx = (ch.id - 2) * 5;
                              setActivePuzzleIndex(targetIdx);
                              setSelectedCampaignLevelId(null);
                              localStorage.removeItem('connexions_selected_level');
                            }}
                            className="hover:text-noir-text cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed text-noir-muted flex items-center gap-1.5"
                          >
                            ← Ch. Préced.
                          </button>

                          <div className="flex items-center gap-2">
                            <span className="text-[10px] font-ui text-noir-muted">
                              Progression :{' '}
                              <strong className="text-noir-text">{solvedCount} / 5</strong>
                            </span>
                            <div className="w-20 bg-noir-bg h-2 rounded-full overflow-hidden inline-block border border-noir-border">
                              <div
                                className={`${accent.bg} h-full transition-all duration-300`}
                                style={{ width: `${(solvedCount / 5) * 100}%` }}
                              />
                            </div>
                          </div>

                          <button
                            disabled={ch.id === 5}
                            onClick={() => {
                              playSfx(280, 'sine', 0.1);
                              setSelectedCampaignChapterId(ch.id + 1);
                              localStorage.setItem(
                                'connexions_selected_chapter',
                                (ch.id + 1).toString(),
                              );
                              const targetIdx = ch.id * 5;
                              setActivePuzzleIndex(targetIdx);
                              setSelectedCampaignLevelId(null);
                              localStorage.removeItem('connexions_selected_level');
                            }}
                            className="hover:text-noir-text cursor-pointer disabled:opacity-30 disabled:cursor-not-allowed text-noir-muted flex items-center gap-1.5"
                          >
                            Ch. Suiv. →
                          </button>
                        </div>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          ) : (
            /* DAILY CHALLENGE MODE SECTION */
            <div className="w-full flex flex-col items-center text-center">
              <div className="bg-[#FFFDF4] border-2 border-amber-400 rounded-3xl p-5 w-full shadow-md relative overflow-hidden">
                {/* Floating shine decoration */}
                <span className="absolute top-0 right-0 w-24 h-24 bg-amber-400/10 rounded-full blur-xl pointer-events-none" />

                <span className="text-[10px] font-mono font-black uppercase bg-amber-400 text-amber-950 px-3 py-1 rounded-full mb-1.5 inline-block tracking-wider shadow-xs">
                  ⚡ Mode Défi Chronométré ⚡
                </span>

                <h2 className="font-serif font-black text-2xl text-neutral-900 mt-2 flex items-center justify-center gap-1.5">
                  La Grille du Jour
                </h2>

                <p className="text-neutral-500 text-xs mt-1">
                  Une grille unique, un score à inscrire au Panthéon. Changement quotidien
                  automatique.
                </p>

                {/* Ticking Stop Watch */}
                <div className="flex items-center justify-center gap-2 mt-4 bg-neutral-900 text-neutral-50 py-2.5 px-5 rounded-2xl max-w-xs mx-auto shadow-md">
                  <Clock
                    className={`w-5 h-5 text-amber-400 ${timerRunning ? 'animate-pulse' : ''}`}
                  />
                  <span className="font-mono text-xl font-bold tracking-widest text-[#EAEA10]">
                    {formatTime(timerSeconds)}
                  </span>
                  <span className="text-neutral-400 text-[10px] border-l border-neutral-700 pl-2 font-mono ml-1 uppercase">
                    Secs : {timerSeconds}
                  </span>
                </div>

                <div className="mt-3.5 flex items-center justify-center gap-1 text-xs text-amber-900/80 font-bold bg-amber-100/50 py-1.5 px-3 rounded-lg max-w-md mx-auto">
                  <Flame className="w-4 h-4 text-orange-600" />
                  <span>Votre score final sera calculé par rapport à votre chrono !</span>
                </div>
              </div>
            </div>
          )}

          {/* Ambient zone: game grid screen (orange/brown drifting gradient) */}
          <div
            className={`zone-grid ${getChapterMoodClass(puzzle.chapterId)} w-full flex flex-col items-center`}
          >
            {/* Active Level Header Board */}
            {(gameMode !== 'campaign' ||
              (selectedCampaignChapterId !== null && selectedCampaignLevelId !== null)) &&
              !(gameEnded && resultStatus === 'won') && (
                <motion.div
                  id="active-level-board"
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="w-full bg-noir-surface border border-noir-border rounded-lg p-5 mb-4 text-center md:text-left scroll-mt-6 font-ui"
                >
                  <div className="flex flex-col items-center md:items-start">
                    <div className="flex items-center gap-1.5 justify-center md:justify-start">
                      <span
                        className={`text-[10px] font-ui uppercase ${getChapterAccent(puzzle.chapterId).bg} ${getChapterAccent(puzzle.chapterId).textOn} px-2 py-0.5 rounded-md font-bold tracking-wider`}
                      >
                        {gameMode === 'campaign' ? `Chapitre ${puzzle.chapterId}` : 'Défi du jour'}
                      </span>
                      {gameMode === 'campaign' && (
                        <span className="text-[10px] font-ui text-noir-muted font-bold">
                          Niveau {puzzle.levelId} : {puzzle.title}
                        </span>
                      )}
                    </div>
                    <h2 className="font-display font-bold text-xl text-noir-text mt-1 leading-tight">
                      {gameMode === 'campaign' ? `Grille de l'Auteur` : `Le Défi du Jour`}
                    </h2>
                  </div>
                </motion.div>
              )}

            {/* Notification / Alert Status Message banner */}
            {!(gameEnded && resultStatus === 'won') && (
              <div className="w-full mt-5 mb-2 px-1">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={statusMessage.text || 'empty'}
                    initial={{ opacity: 0, scale: 0.96, y: -4 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    exit={{ opacity: 0, scale: 0.96, y: 4 }}
                    className={`w-full min-h-[46px] flex items-center justify-center text-center px-4 py-2.5 rounded-lg border transition-all duration-200 font-ui bg-noir-surface ${
                      !statusMessage.text
                        ? 'border-noir-border'
                        : statusMessage.type === 'error'
                          ? 'border-rose-500'
                          : statusMessage.type === 'success'
                            ? 'border-noir-green'
                            : statusMessage.type === 'warning'
                              ? 'border-noir-orange animate-shake'
                              : 'border-noir-blue'
                    }`}
                  >
                    {statusMessage.text ? (
                      <div className="flex items-center justify-center gap-2">
                        <span className="text-sm">
                          {statusMessage.type === 'error' && '❌'}
                          {statusMessage.type === 'success' && '✅'}
                          {statusMessage.type === 'warning' &&
                            (statusMessage.text.includes('Presque') ? '⚡' : '⚠️')}
                          {statusMessage.type === 'info' && '💡'}
                        </span>
                        <p
                          className={`text-xs sm:text-sm font-bold tracking-wide ${
                            statusMessage.type === 'error'
                              ? 'text-rose-400'
                              : statusMessage.type === 'success'
                                ? 'text-noir-green'
                                : statusMessage.type === 'warning'
                                  ? 'text-noir-orange'
                                  : 'text-noir-blue'
                          }`}
                        >
                          {statusMessage.text}
                        </p>
                      </div>
                    ) : (
                      <p className="text-xs font-semibold text-noir-muted tracking-wide">
                        Sélectionnez 4 mots et validez pour voir le résultat.
                      </p>
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>
            )}

            {/* Main gameplay area wrapper */}
            {gameMode !== 'campaign' ||
            (selectedCampaignChapterId !== null && selectedCampaignLevelId !== null) ? (
              <>
                {/* Solved categories displaying fully solved blocks */}
                {!(gameEnded && resultStatus === 'won') && (
                  <div className="w-full flex flex-col gap-3 mb-4 font-ui">
                    <AnimatePresence mode="popLayout">
                      {solvedCats.map((catIdx) => {
                        const cat = puzzle.cats[catIdx];
                        const styles = getDifficultyColorStyles(cat.difficulty);
                        return (
                          <motion.div
                            key={cat.name}
                            initial={{ opacity: 0, scale: 0.94, y: -6 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            exit={{ opacity: 0, scale: 0.9 }}
                            transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                            className={`w-full rounded-lg p-4 flex flex-col items-center justify-center text-center select-none ${styles.bg} ${styles.text}`}
                          >
                            <span className="text-[10px] uppercase font-ui tracking-widest opacity-80 font-bold mb-0.5">
                              {getDifficultyTitle(cat.difficulty)}
                            </span>
                            <h3 className="font-display text-lg font-bold tracking-tight leading-tight">
                              {cat.name}
                            </h3>
                            <p className="text-xs font-bold tracking-wide mt-1.5 uppercase opacity-90">
                              {cat.words.join('  •  ')}
                            </p>
                          </motion.div>
                        );
                      })}
                    </AnimatePresence>
                  </div>
                )}

                {/* 3. Interactive GRID of words OR Challenge Screen */}
                {!gameEnded && solvedCats.length === 3 ? (
                  /* Challenge Screen */
                  <div
                    className={`w-full bg-noir-surface border rounded-lg p-6 mb-4 text-center transition-all font-ui ${isChallengeShaking ? 'animate-shake border-rose-500 bg-rose-500/5' : 'border-noir-border'}`}
                  >
                    <h3 className="text-sm font-bold uppercase tracking-widest text-noir-green font-ui mb-3">
                      Défi Final !
                    </h3>
                    <p className="text-noir-text font-ui text-xs sm:text-sm md:text-base font-bold leading-relaxed max-w-sm mx-auto mb-6">
                      Vous avez trouvé les 3 premiers groupes ! Quel est le point commun de ces 4
                      derniers mots ?
                    </p>

                    {/* Grid showing the 4 remaining words */}
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-xl mx-auto mb-6">
                      {getActiveWordItems().map((item) => (
                        <div
                          key={item.id}
                          className="bg-noir-bg border border-noir-border rounded-lg p-4 font-ui text-xs sm:text-sm font-bold tracking-wide text-noir-text flex items-center justify-center text-center select-none h-14"
                        >
                          {item.word}
                        </div>
                      ))}
                    </div>

                    {/* Text Input Form */}
                    <form
                      onSubmit={handleSubmitChallengeAnswer}
                      className="w-full max-w-sm mx-auto flex flex-col items-center gap-4"
                    >
                      <input
                        type="text"
                        value={challengeValue}
                        onChange={(e) => setChallengeValue(e.target.value)}
                        placeholder="Tapez le point commun..."
                        className={`w-full px-5 py-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-noir-green/40 text-noir-text text-center font-semibold text-sm sm:text-base transition-all bg-noir-bg ${isChallengeShaking ? 'border-rose-500 ring-2 ring-rose-500/20' : 'border-noir-border'}`}
                        autoFocus
                      />
                      <button
                        type="submit"
                        disabled={!challengeValue.trim()}
                        className={`py-2.5 px-8 rounded-lg text-xs sm:text-sm font-bold transition-all border ${
                          challengeValue.trim()
                            ? 'bg-noir-green text-noir-bg border-transparent cursor-pointer hover:opacity-90'
                            : 'bg-transparent text-noir-muted border-noir-border cursor-not-allowed'
                        }`}
                      >
                        Valider
                      </button>
                    </form>
                  </div>
                ) : (
                  /* Normal gameplay Grid and previews */
                  <>
                    {getActiveWordItems().length > 0 && (
                      <div className="relative w-full bg-noir-bg border border-noir-border rounded-lg p-3">
                        <div className="w-full grid grid-cols-4 gap-3">
                          {getActiveWordItems().map((item) => {
                            const isSelected = selectedWords.includes(item.word);
                            const isShaking = shakingCells.includes(item.word);

                            return (
                              <button
                                key={item.id}
                                id={`cell-${item.word}`}
                                onClick={() => handleWordClick(item.word)}
                                className={`cell-interactive w-full aspect-square md:h-[88px] md:aspect-auto rounded-2xl p-2.5 flex items-center justify-center text-center font-sans text-xs sm:text-sm font-semibold tracking-wide cursor-pointer focus:outline-none select-none border transition-all duration-150 ${getCellThemeStyles(isSelected, isShaking)}`}
                              >
                                <span className="hyphens-auto line-clamp-3 leading-snug w-full px-0.5 break-all">
                                  {item.word}
                                </span>
                              </button>
                            );
                          })}
                        </div>

                        {/* Transparent overlay on failed level directly on top of the grid */}
                        {gameEnded && resultStatus === 'lost' && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="absolute inset-0 bg-noir-bg/95 backdrop-blur-[2.5px] rounded-lg flex flex-col items-center justify-center p-4 text-center z-20 border border-rose-500/30 font-ui"
                          >
                            <div className="bg-rose-500/10 text-rose-400 p-2.5 rounded-full mb-2 border border-rose-500/30">
                              <X className="w-7 h-7" />
                            </div>
                            <h4 className="font-display font-bold text-lg sm:text-xl text-noir-text leading-tight">
                              Niveau Échoué ! 😭
                            </h4>
                            <p className="text-noir-muted text-[10.5px] sm:text-xs mt-2 max-w-sm px-2 leading-relaxed font-semibold">
                              Vous avez épuisé vos 4 vies sur cette grille complexe de l'auteur. Les
                              catégories non trouvées restent masquées pour éviter de vous spoiler !
                              🤫
                            </p>

                            <div className="flex flex-wrap gap-2 mt-4 justify-center">
                              {gameMode === 'campaign' && (
                                <button
                                  onClick={handleRetryLevel}
                                  className="py-2 px-4 bg-noir-orange hover:opacity-90 text-noir-bg font-bold rounded-lg text-xs flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
                                >
                                  <RefreshCw className="w-3 h-3" />
                                  Retenter le niveau
                                </button>
                              )}

                              {gameMode === 'campaign' ? (
                                <button
                                  onClick={() => {
                                    playSfx(300, 'sine', 0.08);
                                    setSelectedCampaignChapterId(null);
                                    localStorage.removeItem('connexions_selected_chapter');
                                    setSelectedCampaignLevelId(null);
                                    localStorage.removeItem('connexions_selected_level');
                                  }}
                                  className="py-2 px-4 bg-noir-surface hover:bg-noir-border text-noir-text border border-noir-border font-bold rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                                >
                                  Retour aux Chapitres
                                </button>
                              ) : (
                                <button
                                  onClick={handleShareScoreCopy}
                                  className="py-2 px-4 bg-noir-surface hover:bg-noir-border text-noir-text border border-noir-border font-bold rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                                >
                                  <Share2 className="w-3.5 h-3.5" />
                                  Partager mes résultats
                                </button>
                              )}
                            </div>
                          </motion.div>
                        )}

                        {/* Overlay start & countdown for the Daily Challenge */}
                        {gameMode === 'daily' && !dailyStarted && !gameEnded && (
                          <motion.div
                            initial={{ opacity: 0 }}
                            animate={{ opacity: 1 }}
                            className="absolute inset-0 bg-noir-surface rounded-lg flex flex-col items-center justify-center p-6 text-center z-20 border border-noir-border font-ui"
                          >
                            {dailyCountdown === null ? (
                              <>
                                <div className="bg-noir-orange/15 text-noir-orange p-3.5 rounded-full mb-3 border border-noir-orange/30">
                                  <Clock className="w-8 h-8 animate-pulse" />
                                </div>
                                <h4 className="font-display font-bold text-xl sm:text-2xl text-noir-text leading-tight">
                                  Le Défi du Jour ⏱️
                                </h4>
                                <p className="text-noir-muted text-xs sm:text-sm mt-2 max-w-sm px-4 leading-relaxed font-semibold">
                                  Trouvez les connexions thématiques cachées dans la grille le plus
                                  vite possible. Dès que vous lancez, le compteur démarre !
                                </p>

                                <button
                                  onClick={() => {
                                    handleUserGestureAudioTrigger();
                                    playSfx(300, 'sine', 0.1, 0.1);
                                    setDailyCountdown(3);
                                  }}
                                  className="mt-6 py-3 px-8 bg-noir-orange hover:opacity-90 text-noir-bg hover:scale-105 active:scale-95 font-bold rounded-lg text-sm flex items-center gap-2 transition-all cursor-pointer"
                                >
                                  <span>Commencer le puzzle</span>
                                </button>
                              </>
                            ) : (
                              <div className="flex flex-col items-center justify-center">
                                <motion.span
                                  key={dailyCountdown}
                                  initial={{ opacity: 0, scale: 0.3 }}
                                  animate={{ opacity: 1, scale: 1.4 }}
                                  transition={{ type: 'spring', stiffness: 450, damping: 15 }}
                                  className="text-8xl font-display font-bold text-noir-text tracking-tighter"
                                >
                                  {dailyCountdown === 0 ? 'GO !' : dailyCountdown}
                                </motion.span>
                                <p className="text-[10px] uppercase font-ui tracking-widest text-noir-muted font-bold mt-6">
                                  Le chrono va démarrer...
                                </p>
                              </div>
                            )}
                          </motion.div>
                        )}
                      </div>
                    )}

                    {/* Selected category elements definition preview */}
                    {selectedWords.length > 0 && (
                      <div className="w-full mt-4 bg-noir-surface border border-noir-border p-2.5 rounded-lg text-center text-xs text-noir-muted font-ui">
                        Sélection :{' '}
                        <span className="font-bold text-noir-text">{selectedWords.join(', ')}</span>{' '}
                        ({selectedWords.length}/4)
                      </div>
                    )}
                  </>
                )}

                {/* Lives & Attempts markers board */}
                {!gameEnded && (
                  <div className="flex flex-col items-center mt-6 w-full bg-noir-surface p-3 rounded-lg border border-noir-border font-ui">
                    <div className="flex items-center gap-3">
                      <span className="text-xs font-ui font-bold text-noir-muted uppercase tracking-wider">
                        Chances restantes :
                      </span>
                      <div className="flex gap-2">
                        {(() => {
                          // Uniform severity color for all remaining chances: green (4/4) -> yellow (3/4) -> orange (2/4) -> red (1/4)
                          const severityColor =
                            lives === 4
                              ? 'bg-noir-green'
                              : lives === 3
                                ? 'bg-noir-yellow'
                                : lives === 2
                                  ? 'bg-noir-orange'
                                  : 'bg-noir-red';
                          return [1, 2, 3, 4].map((pt) => {
                            const active = pt <= lives;
                            return (
                              <span
                                key={pt}
                                className={`w-5 h-3 rounded-sm transition-all duration-300 ${
                                  active ? `${severityColor} scale-105` : 'bg-noir-border scale-90'
                                }`}
                              />
                            );
                          });
                        })()}
                      </div>
                    </div>
                  </div>
                )}

                {/* 4. Result/History actions buttons block */}
                {gameEnded && resultStatus === 'won' && (
                  <>
                    <motion.div
                      id="victory-board"
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="w-full bg-noir-surface border border-noir-border rounded-lg p-6 mt-6 text-center flex flex-col items-center scroll-mt-6 font-ui"
                    >
                      <span className="text-[10px] font-ui uppercase bg-noir-green text-noir-bg px-2.5 py-0.5 rounded-md font-bold mb-3 inline-block tracking-wider">
                        Grille Résolue
                      </span>
                      <h3 className="font-display font-bold text-3xl text-noir-text">Bravo !</h3>
                      <p className="text-noir-muted text-xs mt-1.5 max-w-sm font-semibold">
                        Vous avez trouvé toutes les connexions linguistiques en {guesses.length}{' '}
                        tentative(s) !
                      </p>

                      {/* 4 colored squares recapping the categories */}
                      <div className="grid grid-cols-4 gap-2 w-full max-w-sm mt-5">
                        {puzzle.cats.map((cat, cIdx) => {
                          const styles = getDifficultyColorStyles(cat.difficulty);
                          return (
                            <div
                              key={cIdx}
                              className={`aspect-square rounded-md flex items-center justify-center p-1 text-center ${styles.bg} ${styles.text}`}
                            >
                              <span className="text-[8px] font-bold uppercase leading-tight line-clamp-3">
                                {cat.name}
                              </span>
                            </div>
                          );
                        })}
                      </div>

                      {/* Stats side by side: erreurs + temps (défi du jour) / tentatives (campagne) */}
                      <div className="flex gap-3 mt-5 w-full max-w-sm">
                        <div className="flex-1 bg-noir-bg border border-noir-border rounded-lg py-3">
                          <div className="text-xl font-display font-bold text-noir-text">
                            {4 - lives}
                          </div>
                          <div className="text-[9px] font-ui uppercase text-noir-muted tracking-widest font-bold mt-0.5">
                            Erreurs
                          </div>
                        </div>
                        <div className="flex-1 bg-noir-bg border border-noir-border rounded-lg py-3">
                          <div className="text-xl font-display font-bold text-noir-text">
                            {gameMode === 'daily' ? formatTime(timerSeconds) : guesses.length}
                          </div>
                          <div className="text-[9px] font-ui uppercase text-noir-muted tracking-widest font-bold mt-0.5">
                            {gameMode === 'daily' ? 'Temps' : 'Tentatives'}
                          </div>
                        </div>
                      </div>

                      {gameMode === 'campaign' && (
                        <motion.div
                          animate={{ y: [0, -4, 0] }}
                          transition={{
                            duration: 2,
                            repeat: Infinity,
                            ease: 'easeInOut',
                          }}
                          className="mt-5 bg-noir-bg border border-noir-border rounded-lg p-4 w-full max-w-sm flex flex-col items-center"
                        >
                          <span className="text-[9px] font-ui text-noir-muted uppercase font-bold tracking-widest">
                            Étoiles obtenues
                          </span>
                          <div className="flex gap-1 mt-1.5">
                            {[1, 2, 3].map((sIdx) => (
                              <Star
                                key={sIdx}
                                className={`w-6 h-6 ${
                                  sIdx <= (lives === 4 ? 3 : lives >= 2 ? 2 : 1)
                                    ? 'text-noir-orange fill-noir-orange'
                                    : 'text-noir-border fill-noir-border'
                                }`}
                              />
                            ))}
                          </div>
                          <span className="text-[10px] text-noir-muted font-ui mt-2 font-medium">
                            ({lives} {lives === 1 ? 'vie restante' : 'vies restantes'} ={' '}
                            {lives === 4 ? '3 étoiles' : lives >= 2 ? '2 étoiles' : '1 étoile'})
                          </span>
                          <p className="text-[9.5px] text-noir-orange bg-noir-orange/10 rounded-md px-2 py-1 mt-2.5 max-w-xs text-center font-bold mb-3.5">
                            ⚠️ Note : Les étoiles de ce chapitre seront validées à la réussite
                            complète du chapitre entier.
                          </p>
                          <button
                            onClick={handleShareScoreCopy}
                            className="py-2 px-5 bg-noir-surface hover:bg-noir-border border border-noir-border text-noir-text font-bold rounded-lg text-xs sm:text-sm flex items-center gap-1.5 transition-all cursor-pointer"
                          >
                            <Share2 className="w-3.5 h-3.5" />
                            Partager mes résultats
                          </button>
                        </motion.div>
                      )}

                      {/* Share & Next navigation */}
                      <div className="flex flex-wrap gap-3 mt-6 justify-center w-full">
                        {gameMode === 'campaign' && (
                          <button
                            onClick={handleRetryLevel}
                            className="py-2.5 px-5 bg-noir-surface hover:bg-noir-border border border-noir-border text-noir-text font-bold rounded-lg text-xs sm:text-sm flex items-center gap-1.5 transition-all cursor-pointer"
                          >
                            <RefreshCw className="w-3.5 h-3.5" />
                            Rejouer / Améliorer mon score
                          </button>
                        )}

                        {gameMode === 'campaign' ? (
                          <button
                            onClick={() => {
                              playSfx(300, 'sine', 0.08);
                              setSelectedCampaignChapterId(null);
                              localStorage.removeItem('connexions_selected_chapter');
                              setSelectedCampaignLevelId(null);
                              localStorage.removeItem('connexions_selected_level');
                            }}
                            className="py-2.5 px-5 bg-noir-surface hover:bg-noir-border border border-noir-border text-noir-text font-bold rounded-lg text-xs sm:text-sm flex items-center gap-1.5 transition-all cursor-pointer"
                          >
                            Retour aux Chapitres
                          </button>
                        ) : (
                          <button
                            onClick={handleShareScoreCopy}
                            className="py-2.5 px-5 bg-noir-surface hover:bg-noir-border border border-noir-border text-noir-text font-bold rounded-lg text-xs sm:text-sm flex items-center gap-1.5 transition-all cursor-pointer"
                          >
                            <Share2 className="w-4 h-4" />
                            Partager mes résultats
                          </button>
                        )}

                        {gameMode === 'campaign' && (
                          <button
                            onClick={() => {
                              playSfx(250, 'sine', 0.1);
                              const nextIdx = activePuzzleIndex + 1;
                              if (nextIdx < PUZZLES.length) {
                                const nextPuzzle = PUZZLES[nextIdx];
                                setActivePuzzleIndex(nextIdx);
                                setSelectedCampaignLevelId(nextPuzzle.id);
                                localStorage.setItem(
                                  'connexions_selected_level',
                                  nextPuzzle.id.toString(),
                                );
                                if (nextPuzzle.chapterId !== puzzle.chapterId) {
                                  setSelectedCampaignChapterId(nextPuzzle.chapterId);
                                  localStorage.setItem(
                                    'connexions_selected_chapter',
                                    nextPuzzle.chapterId.toString(),
                                  );
                                }
                                setTimeout(() => {
                                  const el =
                                    document.getElementById('active-level-board') ||
                                    document.getElementById('victory-board');
                                  if (el) {
                                    el.scrollIntoView({ behavior: 'smooth', block: 'start' });
                                  }
                                }, 100);
                              } else {
                                // Last level achieved!
                                setSelectedCampaignChapterId(null);
                                localStorage.removeItem('connexions_selected_chapter');
                                setSelectedCampaignLevelId(null);
                                localStorage.removeItem('connexions_selected_level');
                              }
                            }}
                            className="py-2.5 px-6 bg-noir-green text-noir-bg font-bold rounded-lg text-xs sm:text-sm flex items-center gap-1 transition-all cursor-pointer active:scale-95"
                          >
                            Grille Suivante
                            <ChevronRight className="w-4 h-4" />
                          </button>
                        )}
                      </div>
                    </motion.div>

                    {/* Solved categories displaying fully solved blocks under the victory screen */}
                    <div className="w-full flex flex-col gap-3 mt-4 font-ui">
                      <h4 className="text-xs font-ui font-bold text-noir-muted uppercase tracking-wider text-center mb-1">
                        Catégories trouvées :
                      </h4>
                      {solvedCats.map((catIdx) => {
                        const cat = puzzle.cats[catIdx];
                        const styles = getDifficultyColorStyles(cat.difficulty);
                        return (
                          <motion.div
                            key={cat.name}
                            initial={{ opacity: 0, scale: 0.94, y: 4 }}
                            animate={{ opacity: 1, scale: 1, y: 0 }}
                            className={`w-full rounded-lg p-4 flex flex-col items-center justify-center text-center select-none ${styles.bg} ${styles.text}`}
                          >
                            <span className="text-[10px] uppercase font-ui tracking-widest opacity-80 font-bold mb-0.5">
                              {getDifficultyTitle(cat.difficulty)}
                            </span>
                            <h3 className="font-display text-lg font-bold tracking-tight leading-tight">
                              {cat.name}
                            </h3>
                            <p className="text-xs font-bold tracking-wide mt-1.5 uppercase opacity-90">
                              {cat.words.join('  •  ')}
                            </p>
                          </motion.div>
                        );
                      })}
                    </div>
                  </>
                )}

                {/* Main game board action bottom pills */}
                {!gameEnded && solvedCats.length < 3 && (
                  <div className="flex flex-wrap items-center justify-center gap-3 mt-6 w-full font-ui">
                    <button
                      onClick={handleShuffle}
                      className="py-2.5 px-5 bg-noir-surface hover:bg-noir-border text-noir-text border border-noir-border rounded-lg text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                    >
                      <RefreshCw className="w-3.5 h-3.5" />
                      Mélanger
                    </button>

                    <button
                      onClick={handleClearSelection}
                      disabled={selectedWords.length === 0}
                      className={`py-2.5 px-5 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all border bg-noir-surface border-noir-border ${
                        selectedWords.length > 0
                          ? 'hover:bg-noir-border text-noir-text cursor-pointer'
                          : 'text-noir-muted cursor-not-allowed'
                      }`}
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      Désélectionner Tout
                    </button>

                    <button
                      onClick={handleSubmitGuess}
                      disabled={selectedWords.length !== 4}
                      className={`py-2.5 px-7 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all border ${
                        selectedWords.length === 4
                          ? 'bg-noir-orange text-noir-bg border-transparent cursor-pointer hover:opacity-90'
                          : 'bg-transparent text-noir-muted border-noir-border cursor-not-allowed'
                      }`}
                    >
                      <Check className="w-3.5 h-3.5" />
                      Soumettre
                    </button>
                  </div>
                )}

                {/* Lower utility buttons row */}
                {!gameEnded && solvedCats.length < 3 && (
                  <div className="w-full flex flex-col items-center gap-3 mt-6 border-t border-noir-border pt-4 font-ui">
                    <button
                      onClick={() => setShowHistory(!showHistory)}
                      className="py-2 px-4 rounded-md text-xs font-bold flex items-center gap-1.5 bg-noir-surface text-noir-text border border-noir-border hover:bg-noir-border cursor-pointer transition-colors"
                    >
                      <History className="w-3.5 h-3.5" />
                      {showHistory ? 'Masquer' : `Tentatives (${guesses.length})`}
                    </button>

                    {showHistory && (
                      <motion.div
                        initial={{ opacity: 0, height: 0 }}
                        animate={{ opacity: 1, height: 'auto' }}
                        className="w-full bg-noir-surface border border-noir-border rounded-lg p-4 flex flex-col gap-2"
                      >
                        <h4 className="text-xs font-bold text-noir-muted mb-1 flex items-center gap-1.5 uppercase font-ui">
                          Historique des coups :
                        </h4>
                        {guesses.length === 0 ? (
                          <p className="text-xs text-noir-muted italic">
                            Aucune tentative sur cette grille.
                          </p>
                        ) : (
                          <div className="flex flex-col gap-1.5 max-h-40 overflow-y-auto">
                            {guesses.map((guess, idx) => (
                              <div
                                key={idx}
                                className="flex justify-between items-center bg-noir-bg border border-noir-border rounded-md p-2 px-3 text-xs"
                              >
                                <span className="font-display font-bold text-noir-text truncate">
                                  {guess.join(', ')}
                                </span>
                                <div className="flex gap-1 shrink-0 ml-2">
                                  {guess.map((word, wIdx) => {
                                    let diff: any = 'easy';
                                    let catIdx = -1;
                                    puzzle.cats.forEach((c, cIdx) => {
                                      if (c.words.includes(word)) {
                                        diff = c.difficulty;
                                        catIdx = cIdx;
                                      }
                                    });
                                    // Only reveal the category color once that group has actually been solved,
                                    // otherwise the dot color would spoil unsolved groupings.
                                    const isRevealed = solvedCats.includes(catIdx);
                                    const s = getDifficultyColorStyles(diff);
                                    return (
                                      <div
                                        key={wIdx}
                                        className={`w-2.5 h-2.5 rounded-sm ${isRevealed ? s.bg : 'bg-noir-border'}`}
                                        title={word}
                                      />
                                    );
                                  })}
                                </div>
                              </div>
                            ))}
                          </div>
                        )}
                      </motion.div>
                    )}
                  </div>
                )}
              </>
            ) : selectedCampaignChapterId !== null ? (
              /* Levels Selection placeholder banner when a chapter is chosen but no level has been clicked yet */
              <div className="w-full text-center py-12 px-6 bg-noir-surface border border-noir-border rounded-lg mt-6 select-none font-ui">
                <span className="text-4xl p-3 bg-noir-bg border border-noir-border rounded-lg inline-block">
                  🖋️
                </span>
                <h3 className="font-display text-lg font-bold text-noir-text mt-4">
                  Niveau en Attente...
                </h3>
                <p className="text-xs text-noir-muted mt-2 max-w-sm mx-auto leading-relaxed">
                  Cliquez sur un des <strong className="text-noir-text">niveaux</strong> de ce
                  chapitre ci-dessus pour révéler sa grille de mots et commencer à jouer !
                </p>
              </div>
            ) : (
              /* Chapters Selection placeholder banner when no chapter is chosen */
              <div className="w-full text-center py-12 px-6 bg-noir-surface border border-noir-border rounded-lg mt-6 select-none font-ui">
                <span className="text-4xl p-3 bg-noir-bg border border-noir-border rounded-lg inline-block">
                  📖
                </span>
                <h3 className="font-display text-lg font-bold text-noir-text mt-4">
                  Votre Plume Attend...
                </h3>
                <p className="text-xs text-noir-muted mt-2 max-w-sm mx-auto leading-relaxed">
                  Sélectionnez d'abord un <strong className="text-noir-text">Chapitre</strong>{' '}
                  littéraire ci-dessus pour révéler ses différentes grilles d'expression, puis
                  relevez le défi du premier niveau !
                </p>
              </div>
            )}
          </div>

          {/* Daily mode stats & Leaderboard ranking display */}
          {gameMode === 'daily' && (
            <div className="w-full mt-6 bg-[#EFEFEA] border border-neutral-300 rounded-2xl p-4">
              <h3 className="font-serif font-black text-lg text-neutral-900 mb-2 flex items-center gap-1.5">
                <Medal className="w-5 h-5 text-amber-500" />
                Classement du Défi du Jour
              </h3>
              <p className="text-xs text-neutral-500 mb-3">
                Résolvez aujourd'hui pour voir votre pseudo figurer sur la grille officielle.
              </p>

              <div className="flex flex-col gap-2">
                {dailyLeaderboard.map((player, idx) => {
                  return (
                    <div
                      key={idx}
                      className={`flex items-center justify-between p-2.5 rounded-xl border ${
                        player.isUser
                          ? 'bg-amber-100 border-amber-400 font-bold'
                          : 'bg-white border-neutral-300/80 text-neutral-700'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <span
                          className={`w-6 h-6 rounded-lg text-xs font-mono font-black flex items-center justify-center ${
                            idx === 0
                              ? 'bg-yellow-400 text-yellow-950'
                              : idx === 1
                                ? 'bg-neutral-300 text-neutral-850'
                                : idx === 2
                                  ? 'bg-amber-600 text-amber-50'
                                  : 'bg-neutral-200 text-neutral-500'
                          }`}
                        >
                          {idx + 1}
                        </span>
                        <span className="text-xs truncate max-w-40 font-semibold">
                          {player.name}
                        </span>
                        {player.isUser && (
                          <span className="bg-neutral-900 text-amber-400 text-[8px] px-1 rounded-sm uppercase tracking-wider font-mono">
                            Vous
                          </span>
                        )}
                      </div>

                      <div className="flex items-center gap-3 text-xs font-mono">
                        <span className="text-neutral-400">({player.guessesCount} essais)</span>
                        <span className="font-bold text-neutral-800">
                          {formatTime(player.time)}
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
        </div>

        {/* 4. collapsible SIDE DICTIONARY sidebar drawer (Resizable on desktop, responsive slide sheet) */}
        <AnimatePresence>
          {isSidebarOpen && (
            <motion.aside
              initial={{ opacity: 0, x: 50, scaleX: 0.95 }}
              animate={{ opacity: 1, x: 0, scaleX: 1 }}
              exit={{ opacity: 0, x: 50, scaleX: 0.95 }}
              transition={{ type: 'spring', damping: 25, stiffness: 220 }}
              className="w-full lg:w-[320px] shrink-0 bg-white border border-neutral-300 rounded-3xl p-5 shadow-sm lg:sticky lg:top-24 z-30"
            >
              <div className="flex items-center justify-between border-b border-neutral-200 pb-3 mb-4">
                <div className="flex items-center gap-1.5 text-neutral-900">
                  <BookOpen className="w-5 h-5 text-amber-600" />
                  <h3 className="font-serif font-black text-lg">Dictionnaire</h3>
                </div>

                <button
                  onClick={() => setIsSidebarOpen(false)}
                  className="p-1.5 hover:bg-neutral-100 rounded-lg text-neutral-400 hover:text-black transition-colors cursor-pointer"
                  title="Fermer le dictionnaire"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="bg-[#FFFDF4] p-2.5 rounded-xl border border-amber-200 mb-4 text-xs text-amber-900">
                <Info className="w-4 h-4 mr-1 inline-block text-amber-600 shrink-0 align-sub" />
                <span>
                  Pour vous aider à voir les double-sens linguistiques, lisez ces définitions de 5 à
                  10 mots.
                </span>
              </div>

              {/* Scrollable Definition Cards list */}
              <div className="flex flex-col gap-3.5 max-h-[460px] overflow-y-auto pr-1">
                {Object.keys(puzzle.definitions)
                  .sort((a, b) => a.localeCompare(b, 'fr'))
                  .map((word) => {
                    const definition = puzzle.definitions[word];
                    const solved = solvedCats.some((catIdx) =>
                      puzzle.cats[catIdx].words.includes(word),
                    );
                    const selected = selectedWords.includes(word);

                    return (
                      <div
                        key={word}
                        className={`p-3 rounded-2xl border transition-all ${
                          solved
                            ? 'bg-neutral-100/50 border-neutral-200 text-neutral-400 opacity-60'
                            : selected
                              ? 'bg-[#EFEFEA] border-neutral-900 ring-2 ring-neutral-300'
                              : 'bg-white border-neutral-300 hover:border-neutral-500'
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="font-serif font-black text-sm text-neutral-800 break-all">
                            {word}
                          </span>
                          {solved ? (
                            <span className="text-[10px] bg-emerald-100 text-emerald-800 px-1.5 rounded-sm font-bold uppercase">
                              Résolu
                            </span>
                          ) : selected ? (
                            <span className="text-[10px] bg-neutral-900 text-white px-1.5 rounded-sm font-bold">
                              Sélectionné
                            </span>
                          ) : null}
                        </div>

                        <p className="text-xs text-neutral-600 italic mt-1 leading-snug">
                          {definition}
                        </p>
                      </div>
                    );
                  })}
              </div>

              <div className="mt-4 pt-3 border-t border-neutral-200 text-[10px] text-center text-neutral-400 font-mono">
                Petit Robert de Connexions
              </div>
            </motion.aside>
          )}
        </AnimatePresence>
      </div>

      {/* 5. Cozy general footer */}
      <footer className="w-full max-w-xl mx-auto px-4 text-center mt-12 pt-6 border-t border-neutral-300/60 text-neutral-500 text-xs">
        <p className="font-serif text-sm">Fait avec passion pour le sens des mots.</p>
        <p className="font-mono text-[9px] mt-1.5 text-neutral-400">
          Chaque chapitre présente un défi ultime plus cornélien que les autres. Gardez patience !
        </p>

        <div className="mt-5 flex justify-center gap-3">
          <button
            onClick={() => setShowRules(true)}
            className="text-xs text-neutral-500 hover:text-neutral-900 hover:underline cursor-pointer"
          >
            Comment jouer ?
          </button>
          <span>•</span>
          <button
            onClick={handleResetProgressConfirm}
            className="text-xs text-rose-500 hover:text-rose-800 hover:underline cursor-pointer"
          >
            Réinitialiser ma progression
          </button>
        </div>
      </footer>

      {/* 5.5 customizable Espace Profil Modal */}
      {showProfile && (
        <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ scale: 0.94, opacity: 0, y: 15 }}
            animate={{ scale: 1, opacity: 1, y: 0 }}
            className="bg-[#faf9f5] border border-neutral-300 rounded-3xl p-6 w-full max-w-3xl shadow-2xl relative max-h-[90vh] overflow-y-auto"
          >
            <button
              onClick={() => setShowProfile(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-neutral-200/85 text-neutral-500 hover:text-neutral-900 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="flex items-center gap-3 border-b border-neutral-200 pb-4 mb-5">
              <span className="text-4xl p-2 bg-neutral-100 rounded-2xl">{profile.avatar}</span>
              <div>
                <h2 className="font-serif text-2xl font-black text-neutral-900 leading-tight">
                  Votre Espace Profil
                </h2>
                <p className="text-xs text-neutral-500">
                  Personnalisez votre avatar d'écrivain et pistez votre progression globale.
                </p>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* LEFT COLUMN: IDENTITÉ & SAUVEGARDE */}
              <div className="space-y-5">
                {/* Avatar picker strip */}
                <div className="bg-white/50 border border-neutral-200/80 rounded-2xl p-4">
                  <h3 className="text-xs font-mono tracking-wider text-neutral-500 uppercase font-black mb-3">
                    Choisir votre portrait d'écrivain :
                  </h3>
                  <div className="grid grid-cols-6 gap-2">
                    {[
                      { icon: '🥖', title: 'Le Boulanger' },
                      { icon: '🍇', title: 'Le Vigneron' },
                      { icon: '🎨', title: "L'Artiste" },
                      { icon: '🐸', title: 'Le Gourmet' },
                      { icon: '🎭', title: 'Le Poète' },
                      { icon: '🥐', title: "L'Épicurien" },
                    ].map((item) => {
                      const isSelected = profile.avatar === item.icon;
                      return (
                        <button
                          key={item.icon}
                          onClick={() => {
                            playSfx(420, 'sine', 0.08);
                            updateProfileAndSave((prev) => ({ ...prev, avatar: item.icon }));
                          }}
                          className={`py-3.5 rounded-xl text-xl flex flex-col items-center justify-center border transition-all cursor-pointer ${
                            isSelected
                              ? 'bg-neutral-900 border-transparent text-white ring-2 ring-neutral-400 scale-105'
                              : 'bg-white border-neutral-200 hover:border-neutral-350 hover:bg-neutral-50'
                          }`}
                          title={item.title}
                        >
                          <span>{item.icon}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Name customization */}
                <div className="bg-white/50 border border-neutral-200/80 rounded-2xl p-4">
                  <h3 className="text-xs font-mono tracking-wider text-neutral-500 uppercase font-black mb-2">
                    Nom ou pseudonyme :
                  </h3>
                  <input
                    type="text"
                    maxLength={18}
                    value={profile.name}
                    onChange={(e) => {
                      setPlayerName(e.target.value);
                    }}
                    placeholder="Votre nom d'écrivain..."
                    className="bg-white border border-neutral-350 rounded-2xl px-4 py-2.5 text-neutral-850 w-full focus:ring-1 focus:ring-neutral-400 focus:outline-none text-sm font-semibold"
                  />
                </div>

                {/* Visual Grid Skins Customize Selector */}
                <div className="bg-white/50 border border-neutral-200/80 rounded-2xl p-4">
                  <h3 className="text-xs font-mono tracking-wider text-neutral-500 uppercase font-black mb-3">
                    Skins & Thèmes de Grille débloqués :
                  </h3>
                  <div className="space-y-2">
                    {[
                      {
                        id: 'classic',
                        name: 'Plume Céleste (Classique) 🪶',
                        req: 0,
                        preview: 'text-neutral-850 bg-[#EFEFEA]',
                      },
                      {
                        id: 'midnight',
                        name: 'Encre de Minuit 🌌',
                        req: 5,
                        preview: 'text-neutral-100 bg-[#2E2E38]',
                      },
                      {
                        id: 'cafe',
                        name: 'Café Littéraire ☕',
                        req: 15,
                        preview: 'text-[#584020] bg-[#F4EBD0]',
                      },
                      {
                        id: 'emerald',
                        name: 'Jardin Émeraude 🌿',
                        req: 30,
                        preview: 'text-emerald-100 bg-[#0E3A20]',
                      },
                      {
                        id: 'royal',
                        name: 'Plume Impériale 🪶',
                        req: 45,
                        preview: 'text-amber-200 bg-[#2A1542]',
                      },
                    ].map((skin) => {
                      const isUnlocked = currentTotalStars >= skin.req;
                      const isSel = (profile.selectedSkin || 'classic') === skin.id;

                      return (
                        <button
                          key={skin.id}
                          disabled={!isUnlocked}
                          onClick={() => {
                            playSfx(440, 'sine', 0.1);
                            updateProfileAndSave((prev) => ({ ...prev, selectedSkin: skin.id }));
                          }}
                          className={`w-full flex items-center justify-between p-2.5 rounded-xl border transition-all text-xs font-semibold relative overflow-hidden ${
                            isSel
                              ? 'bg-neutral-900 text-white border-transparent ring-2 ring-amber-400 font-bold'
                              : 'bg-white text-neutral-700 border-neutral-200 hover:border-neutral-350 hover:bg-neutral-50'
                          } ${!isUnlocked ? 'opacity-40 cursor-not-allowed' : 'cursor-pointer'}`}
                        >
                          <div className="flex items-center gap-2 min-w-0">
                            {/* Preview box */}
                            <span
                              className={`w-5 h-5 rounded-md flex items-center justify-center font-mono text-[9px] font-bold border border-neutral-300 ${skin.preview}`}
                            >
                              Aa
                            </span>
                            <span className="truncate">{skin.name}</span>
                          </div>

                          <div className="flex items-center gap-1.5 shrink-0">
                            {isUnlocked ? (
                              isSel ? (
                                <span className="text-[10px] bg-amber-500 text-neutral-950 font-black px-1.5 py-0.5 rounded-md font-mono uppercase tracking-wider">
                                  Actif
                                </span>
                              ) : (
                                <span className="text-[10px] bg-neutral-150 text-neutral-600 px-1.5 py-0.5 rounded-md font-mono uppercase tracking-wider">
                                  Choisir
                                </span>
                              )
                            ) : (
                              <span className="text-[9.5px] text-amber-700 font-mono font-bold flex items-center gap-1">
                                🔒 Requis : {skin.req} ★
                              </span>
                            )}
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Connection and Sync Status Area */}
                <div className="bg-amber-55/40 border border-amber-300 p-4.5 rounded-3xl text-left">
                  <h3 className="text-xs font-mono tracking-wider text-amber-800 uppercase font-black mb-2 flex items-center gap-1.5">
                    <Lock className="w-3.5 h-3.5 text-amber-600" />
                    <span>Statut de sauvegarde :</span>
                  </h3>

                  {!currentUser ? (
                    <div>
                      <p className="text-[11px] text-neutral-700 leading-relaxed mb-3">
                        ⚠️ Mode <strong>Invité</strong> actif. Vos progrès seront perdus à la
                        fermeture du navigateur. Créez un compte gratuit pour sécuriser vos
                        chapitres !
                      </p>
                      <button
                        onClick={() => {
                          setShowProfile(false);
                          setShowAuthModal(true);
                          playSfx(400, 'sine', 0.1);
                        }}
                        className="w-full py-2.5 bg-amber-500 hover:bg-amber-600 text-white rounded-xl font-bold text-xs shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
                      >
                        <LogIn className="w-4 h-4" />
                        <span>Se connecter / S'inscrire</span>
                      </button>
                    </div>
                  ) : (
                    <div>
                      <p className="text-[11px] text-emerald-800 leading-relaxed mb-3 flex items-start gap-1.5">
                        <Check className="w-4 h-4 shrink-0 text-emerald-600 mt-0.5" />
                        <span>
                          Synchronisé en ligne :{' '}
                          <strong className="break-all">{currentUser.email}</strong>. Vos chapitres
                          et succès sont protégés !
                        </span>
                      </p>
                      <button
                        onClick={() => {
                          playSfx(380, 'sine', 0.1);
                          signOut(auth).then(() => {
                            setStatusMessage({
                              text: 'Déconnexion effectuée. Mode invité actif.',
                              type: 'info',
                            });
                            setShowProfile(false);
                          });
                        }}
                        className="w-full py-2 bg-neutral-200 hover:bg-neutral-300 text-neutral-850 rounded-xl font-bold text-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
                      >
                        <LogOut className="w-4 h-4" />
                        <span>Se déconnecter de mon compte</span>
                      </button>
                    </div>
                  )}
                </div>
              </div>

              {/* RIGHT COLUMN: PERFORMANCES & SUCCÈS */}
              <div className="space-y-5">
                {/* Detailed Stats Cards */}
                <div>
                  <h3 className="text-xs font-mono tracking-wider text-neutral-500 uppercase font-black mb-2.5">
                    Statistiques de plume :
                  </h3>
                  <div className="grid grid-cols-2 gap-3 text-center">
                    <div className="p-3.5 bg-white border border-neutral-200 rounded-2xl shadow-xs">
                      <span className="text-2xl font-serif font-black text-neutral-850">
                        {profile.totalGamesPlayed}
                      </span>
                      <span className="text-[10px] uppercase font-mono block text-neutral-400 mt-0.5 font-bold">
                        Parties Jouées
                      </span>
                    </div>
                    <div className="p-3.5 bg-white border border-neutral-200 rounded-2xl shadow-xs">
                      <span className="text-2xl font-serif font-black text-[#10B981]">
                        {Math.round((profile.wins / Math.max(1, profile.totalGamesPlayed)) * 100)}%
                      </span>
                      <span className="text-[10px] uppercase font-mono block text-neutral-400 mt-0.5 font-bold">
                        Taux de Succès
                      </span>
                    </div>
                    <div className="p-3.5 bg-white border border-neutral-200 rounded-2xl shadow-xs">
                      <span className="text-2xl font-serif font-black text-[#D97706] flex items-center justify-center gap-1">
                        🔥 {profile.dailyStreak}
                      </span>
                      <span className="text-[10px] uppercase font-mono block text-neutral-400 mt-0.5 font-bold">
                        Série Quotidienne
                      </span>
                    </div>
                    <div className="p-3.5 bg-white border border-neutral-200 rounded-2xl shadow-xs">
                      <span className="text-2xl font-serif font-black text-indigo-600">
                        {profile.perfectGrids.length}
                      </span>
                      <span className="text-[10px] uppercase font-mono block text-neutral-400 mt-0.5 font-bold">
                        Grilles Parfaites
                      </span>
                    </div>
                  </div>
                </div>

                {/* Campaign Levels Progress Bar */}
                <div className="bg-neutral-100/60 border border-neutral-200/80 p-4 rounded-2xl">
                  <div className="flex justify-between text-xs font-mono font-black text-neutral-600 mb-1.5 uppercase tracking-wide">
                    <span>Aventure Littéraire</span>
                    <span>
                      {profile.completedIds.length} / 25 résolus (
                      {Math.round((profile.completedIds.length / 25) * 100)}%)
                    </span>
                  </div>
                  <div className="w-full bg-neutral-200 h-2.5 rounded-full overflow-hidden border border-neutral-300/30">
                    <div
                      className="bg-neutral-800 h-full rounded-full transition-all duration-500"
                      style={{ width: `${(profile.completedIds.length / 25) * 100}%` }}
                    />
                  </div>
                </div>

                {/* Palmarès de Distinction (Badges) */}
                <div>
                  <h3 className="text-xs font-mono tracking-wider text-neutral-500 uppercase font-black mb-2.5">
                    Palmarès des distinctions (Médailles) :
                  </h3>
                  <div className="flex flex-col gap-2 max-h-48 overflow-y-auto pr-1 select-none border border-neutral-200/60 rounded-2xl p-2 bg-neutral-50/50">
                    {[
                      {
                        title: 'Le Flâneur Initié 🎖️',
                        desc: 'Résoudre avec brio votre tout premier casse-tête de mot.',
                        earned: profile.completedIds.length >= 1,
                      },
                      {
                        title: "L'Érudit de Salon 📚",
                        desc: 'Résoudre au moins 5 grilles de la campagne.',
                        earned: profile.completedIds.length >= 5,
                      },
                      {
                        title: "L'Ébéniste Parfait 💯",
                        desc: 'Résoudre un niveau entier de la campagne sans faire la moindre fausse tentative.',
                        earned: profile.perfectGrids.length >= 1,
                      },
                      {
                        title: "L'Astronome Diurne ⚡",
                        desc: 'Valider avec succès au moins 1 Défi du Jour.',
                        earned: profile.lastPlayedDate !== '',
                      },
                      {
                        title: "L'Immortel de la Plume 👑",
                        desc: "Résoudre l'intégralité des 25 grilles de la campagne de mots !",
                        earned: profile.completedIds.length === 25,
                      },
                    ].map((badge, badgeIndex) => (
                      <div
                        key={badgeIndex}
                        className={`flex items-center gap-3 p-2.5 rounded-xl border transition-all ${
                          badge.earned
                            ? 'bg-amber-50 border-amber-250'
                            : 'bg-neutral-100/60 border-neutral-205 opacity-45'
                        }`}
                      >
                        <div className="text-xl shrink-0">{badge.earned ? '🏆' : '🔒'}</div>
                        <div className="text-left min-w-0">
                          <h4 className="text-[11px] font-black text-neutral-800 leading-tight">
                            {badge.title}
                          </h4>
                          <p className="text-[9px] text-neutral-500 mt-0.5 leading-normal line-clamp-1">
                            {badge.desc}
                          </p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Attempt Distribution Bar Chart */}
                <div className="bg-white/55 border border-neutral-200/80 p-4 rounded-2xl">
                  <h3 className="text-xs font-mono tracking-wider text-neutral-500 uppercase font-black mb-2.5">
                    Distribution des essais gagnants :
                  </h3>
                  <div className="flex flex-col gap-1.5 font-mono text-[10px] text-left">
                    {[4, 5, 6, 7, 8].map((count) => {
                      const val = profile.attemptsDistribution[count] || 0;
                      const maxVal = Math.max(
                        ...(Object.values(profile.attemptsDistribution) as number[]),
                        1,
                      );
                      const pct = Math.round((val / maxVal) * 100);

                      return (
                        <div key={count} className="flex items-center gap-2">
                          <span className="w-4 text-center text-neutral-500 font-bold">
                            {count}
                          </span>
                          <div className="flex-1 h-4 bg-[#EFEFEA] rounded-md overflow-hidden relative border border-transparent">
                            <span className="absolute left-2 top-0 text-[8px] text-neutral-400 font-bold uppercase">
                              essais
                            </span>
                            <div
                              className="bg-neutral-800 h-full transition-all duration-300 flex items-center justify-end pr-1.5 text-[9px] font-black text-white"
                              style={{ width: `${Math.max(12, pct)}%` }}
                            >
                              {val}
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            </div>

            <button
              onClick={() => setShowProfile(false)}
              className="mt-6 w-full py-3 bg-neutral-900 hover:bg-black text-amber-300 rounded-full font-bold text-xs shadow-md transition-colors cursor-pointer"
            >
              Fermer Mon Espace Profil
            </button>
          </motion.div>
        </div>
      )}

      {/* 6. Comment Jouer Modal */}
      {showRules && (
        <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-[#faf9f5] border border-neutral-300 rounded-3xl p-6 w-full max-w-md shadow-2xl relative"
          >
            <button
              onClick={() => setShowRules(false)}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-neutral-200/85 text-neutral-500 hover:text-neutral-900 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h2 className="font-serif text-2xl font-black text-neutral-900 pr-8">
              Comment jouer ?
            </h2>

            <p className="text-neutral-600 text-xs mt-3 leading-relaxed">
              Le but est d'unir les 16 mots de la grille en 4 groupes distincts de 4 mots partageant
              un rapport ou concept thématique caché (ex: Synonymes, mots composés, ustensiles).
            </p>

            <div className="flex flex-col gap-2.5 mt-4">
              <h3 className="text-[10px] font-mono tracking-wider text-neutral-400 uppercase font-bold">
                Échelles de complexité :
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <div className="bg-[#FEF9C3] border border-yellow-300 p-2 rounded-xl text-center">
                  <span className="w-2.5 h-2.5 rounded-full bg-yellow-500 inline-block mr-1.5" />
                  <span className="text-xs font-bold text-yellow-900">Jaune (Facile)</span>
                </div>
                <div className="bg-[#DCFCE7] border border-emerald-300 p-2 rounded-xl text-center">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#a3cb38] inline-block mr-1.5" />
                  <span className="text-xs font-bold text-[#1d3004]">Vert (Moyen)</span>
                </div>
                <div className="bg-[#DBEAFE] border border-blue-300 p-2 rounded-xl text-center">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#7ebfec] inline-block mr-1.5" />
                  <span className="text-xs font-bold text-blue-900">Bleu (Dur)</span>
                </div>
                <div className="bg-[#F3E8FF] border border-purple-300 p-2 rounded-xl text-center">
                  <span className="w-2.5 h-2.5 rounded-full bg-[#ba8cef] inline-block mr-1.5" />
                  <span className="text-xs font-bold text-purple-900">Violet (Cruel)</span>
                </div>
              </div>
            </div>

            <ol className="list-decimal list-inside text-xs text-neutral-600 space-y-2 mt-5 border-t border-neutral-300/60 pt-4 leading-normal">
              <li>
                Appuyez sur <strong>4 mots</strong> pour les mettre en surbrillance.
              </li>
              <li>
                Validez avec le gros bouton <strong>Soumettre</strong>.
              </li>
              <li>
                Vous disposez de <strong>4 chances</strong> pour l'ensemble du niveau.
              </li>
              <li>
                Utilisez <strong>le dictionnaire</strong> sur le coté pour comprendre les mots !
              </li>
            </ol>

            <button
              onClick={() => setShowRules(false)}
              className="mt-6 w-full py-2.5 bg-neutral-900 hover:bg-black text-amber-300 rounded-full font-bold text-xs shadow-xs transition-colors cursor-pointer"
            >
              Compris, j'y vais !
            </button>
          </motion.div>
        </div>
      )}
      {/* 5.6 Authenticate Modal (Connexion / Inscription) */}
      {showAuthModal && (
        <div className="fixed inset-0 bg-neutral-900/60 backdrop-blur-xs flex items-center justify-center p-4 z-50">
          <motion.div
            initial={{ scale: 0.94, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            className="bg-[#faf9f5] border border-neutral-300 rounded-3xl p-6 w-full max-w-md shadow-2xl relative"
          >
            <button
              onClick={() => {
                setShowAuthModal(false);
                setAuthError(null);
                setAuthEmail('');
                setAuthPassword('');
                setAuthConfirmPassword('');
              }}
              className="absolute top-4 right-4 p-1.5 rounded-full hover:bg-neutral-200/85 text-neutral-500 hover:text-neutral-900 transition-colors cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Tabs switcher */}
            <div className="flex border-b border-neutral-200 mb-6 mt-2">
              <button
                onClick={() => {
                  playSfx(380, 'sine', 0.08);
                  setAuthTab('login');
                  setAuthError(null);
                }}
                className={`flex-1 pb-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
                  authTab === 'login'
                    ? 'border-amber-500 text-neutral-900'
                    : 'border-transparent text-neutral-400 hover:text-neutral-600'
                }`}
              >
                Se connecter
              </button>
              <button
                onClick={() => {
                  playSfx(380, 'sine', 0.08);
                  setAuthTab('signup');
                  setAuthError(null);
                }}
                className={`flex-1 pb-3 text-sm font-bold border-b-2 transition-all cursor-pointer ${
                  authTab === 'signup'
                    ? 'border-amber-500 text-neutral-900'
                    : 'border-transparent text-neutral-400 hover:text-neutral-600'
                }`}
              >
                S'inscrire
              </button>
            </div>

            <h3 className="font-serif text-xl font-bold text-neutral-900 mb-2">
              {authTab === 'login' ? 'Bon retour parmi nous !' : 'Rejoindre la guilde des mots'}
            </h3>
            <p className="text-xs text-neutral-500 mb-5 leading-normal text-left">
              {authTab === 'login'
                ? 'Saisissez vos identifiants pour synchroniser votre plume.'
                : 'Créez un compte permanent pour sauvegarder vos chapitres et résoudre les grilles.'}
            </p>

            {authError && (
              <div className="bg-rose-50 border border-rose-300 rounded-xl p-3 mb-4 text-xs text-rose-700 font-medium text-left">
                {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4 text-left">
              {authTab === 'signup' && (
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider font-bold text-neutral-400 mb-1">
                    Nom d'écrivain (Affiché)
                  </label>
                  <input
                    type="text"
                    required
                    maxLength={16}
                    placeholder="ex: Victor Hugo"
                    value={authDisplayName}
                    onChange={(e) => setAuthDisplayName(e.target.value)}
                    className="bg-white border border-neutral-350 rounded-2xl px-4 py-2 text-neutral-850 w-full focus:ring-1 focus:ring-neutral-400 focus:outline-none text-sm"
                  />
                </div>
              )}

              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider font-bold text-neutral-400 mb-1">
                  Adresse Courriel (Email)
                </label>
                <input
                  type="email"
                  required
                  placeholder="nom@exemple.com"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="bg-white border border-neutral-350 rounded-2xl px-4 py-2 text-neutral-850 w-full focus:ring-1 focus:ring-neutral-400 focus:outline-none text-sm"
                />
              </div>

              <div>
                <label className="block text-[10px] font-mono uppercase tracking-wider font-bold text-neutral-400 mb-1">
                  Mot de passe
                </label>
                <input
                  type="password"
                  required
                  placeholder="Minimum 6 caractères"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="bg-white border border-neutral-350 rounded-2xl px-4 py-2 text-neutral-850 w-full focus:ring-1 focus:ring-neutral-400 focus:outline-none text-sm"
                />
              </div>

              {authTab === 'signup' && (
                <div>
                  <label className="block text-[10px] font-mono uppercase tracking-wider font-bold text-neutral-400 mb-1">
                    Confirmer le mot de passe
                  </label>
                  <input
                    type="password"
                    required
                    placeholder="Répétez le mot de passe"
                    value={authConfirmPassword}
                    onChange={(e) => setAuthConfirmPassword(e.target.value)}
                    className="bg-white border border-neutral-350 rounded-2xl px-4 py-2 text-neutral-850 w-full focus:ring-1 focus:ring-neutral-400 focus:outline-none text-sm"
                  />
                </div>
              )}

              <button
                type="submit"
                disabled={authFormLoading}
                className="w-full py-2.5 bg-neutral-900 hover:bg-black text-amber-300 rounded-full font-bold text-xs shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-2 mt-2 disabled:opacity-50"
              >
                {authFormLoading ? (
                  <span>Savoir-faire en cours...</span>
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>{authTab === 'login' ? "S'identifier" : 'Créer mon compte'}</span>
                  </>
                )}
              </button>
            </form>

            <div className="relative my-4 flex py-1 items-center">
              <div className="flex-grow border-t border-neutral-300/65"></div>
              <span className="flex-shrink mx-3 text-[10px] font-mono tracking-wider text-neutral-400 uppercase font-semibold">
                ou
              </span>
              <div className="flex-grow border-t border-neutral-300/65"></div>
            </div>

            <button
              type="button"
              onClick={handleGoogleSignIn}
              disabled={authFormLoading}
              className="w-full py-2.5 bg-white border border-neutral-300 hover:bg-neutral-50 hover:border-neutral-400 text-neutral-800 rounded-full font-bold text-xs shadow-xs transition-colors cursor-pointer flex items-center justify-center gap-2"
            >
              <svg className="w-4 h-4 mr-1" viewBox="0 0 24 24" fill="none">
                <path
                  d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                  fill="#4285F4"
                />
                <path
                  d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                  fill="#34A853"
                />
                <path
                  d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l3.18-2.47c-.23-.66-.35-1.37-.35-2.11c0-.74.12-1.45.35-2.11V7.06z"
                  fill="#FBBC05"
                />
                <path
                  d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.16l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                  fill="#EA4335"
                />
              </svg>
              <span>Se connecter avec Google</span>
            </button>

            <div className="mt-5 pt-4 border-t border-neutral-200 text-center">
              <button
                type="button"
                onClick={() => {
                  playSfx(380, 'sine', 0.08);
                  setShowAuthModal(false);
                  setAuthError(null);
                  setStatusMessage({
                    text: 'Mode invité conservé. Votre progression expirera à la fermeture du navigateur.',
                    type: 'info',
                  });
                }}
                className="text-xs text-neutral-500 hover:text-neutral-930 underline cursor-pointer"
              >
                Continuer en tant qu'Invité (sans sauvegarde)
              </button>
            </div>
          </motion.div>
        </div>
      )}
    </div>
  );
}
