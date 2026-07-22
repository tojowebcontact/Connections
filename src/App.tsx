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
  Clock,
  Medal,
  Flame,
  Music,
  ArrowRight,
  Info,
  Heart,
  Lock,
  LogIn,
  LogOut,
  ChevronDown,
  Bell,
  PenSquare,
  Grape,
  Compass,
  Feather,
  Telescope,
  Download,
} from 'lucide-react';
import confetti from 'canvas-confetti';
import { PUZZLES } from './puzzles';
import { DAILY_PUZZLES } from './dailyPuzzles';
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
import chapitre1Photo from './assets/chapters/chapitre-1-fondations.png';
import chapitre2Photo from './assets/chapters/chapitre-2-terroir.png';
import chapitre3Photo from './assets/chapters/chapitre-3-voyage.png';
import chapitre4Photo from './assets/chapters/chapitre-4-cosmos.png';
import chapitre5Photo from './assets/chapters/chapitre-5-mots.jpeg';
import accueilPhoto from './assets/hero/accueil-bureau.png';

// Real chapter photography, added as it becomes available. Chapters without an entry
// here keep the CSS gradient/illustration placeholder.
const CHAPTER_PHOTOS: Record<number, string> = {
  1: chapitre1Photo,
  2: chapitre2Photo,
  3: chapitre3Photo,
  4: chapitre4Photo,
  5: chapitre5Photo,
};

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

// One thin-line lucide icon per chapter, thematically matched, used instead of a
// multicolor emoji wherever a chapter's identity needs a small glyph (chapter header,
// active level header). Colored via the chapter's own accent (CHAPTER_CELL_ACCENTS).
const CHAPTER_ICONS = [BookOpen, Grape, Compass, Telescope, Feather];

// Single source of truth for each chapter's glassmorphism selection accent (word-grid
// cells): unselected cards look identical everywhere, only these colors vary per chapter.
const CHAPTER_CELL_ACCENTS: Record<number, { border: string; bg: string; glow: string }> = {
  1: { border: '#F5B754', bg: 'rgba(120, 90, 40, 0.3)', glow: 'rgba(245, 183, 84, 0.25)' }, // Les Fondations
  2: { border: '#F0788C', bg: 'rgba(120, 50, 65, 0.3)', glow: 'rgba(240, 120, 140, 0.25)' }, // Délices & Terroir
  3: { border: '#6FA8F5', bg: 'rgba(40, 70, 120, 0.3)', glow: 'rgba(111, 168, 245, 0.25)' }, // Art, Jeux & Voyage
  4: { border: '#A78BFA', bg: 'rgba(60, 55, 100, 0.4)', glow: 'rgba(167, 139, 250, 0.25)' }, // Sciences & Cosmos
  5: { border: '#5ECFC9', bg: 'rgba(35, 90, 85, 0.3)', glow: 'rgba(94, 207, 201, 0.25)' }, // L'Art des Mots
};

// The Daily Challenge's own identity color: a deep ruby, deliberately distinct from all 5
// chapter accents above. Applied everywhere a chapter accent would normally apply (word-cell
// selection, nebula backdrop, corner illustration) but keyed off gameMode === 'daily' instead
// of a chapterId, since daily puzzles don't belong to any campaign chapter.
const DAILY_CHALLENGE_ACCENT = {
  border: '#E5484D',
  bg: 'rgba(120, 30, 35, 0.3)',
  glow: 'rgba(229, 72, 77, 0.28)',
};

// Same glassmorphism accent principle as CHAPTER_CELL_ACCENTS, applied to a solved
// category's difficulty color instead of a chapter. Hex values match --color-noir-* in
// index.css exactly (same palette, just expressed as translucent fill/glow here).
const DIFFICULTY_GLOW_ACCENTS: Record<
  'easy' | 'medium' | 'hard' | 'tricky',
  { border: string; bg: string; glow: string }
> = {
  easy: { border: '#ff5c39', bg: 'rgba(255, 92, 57, 0.3)', glow: 'rgba(255, 92, 57, 0.25)' },
  medium: { border: '#2ce8b5', bg: 'rgba(44, 232, 181, 0.3)', glow: 'rgba(44, 232, 181, 0.25)' },
  hard: { border: '#5b7cfa', bg: 'rgba(91, 124, 250, 0.3)', glow: 'rgba(91, 124, 250, 0.25)' },
  tricky: { border: '#8b5cf6', bg: 'rgba(139, 92, 246, 0.3)', glow: 'rgba(139, 92, 246, 0.25)' },
};

// Same glassmorphism accent principle again, this time for the "wrong guess" state shared by
// the shaking cards, the status banner and the chances-remaining dots. Kept apart from chapter
// 2's rose (#F0788C) so an error never reads as that chapter's own selection tint.
const ERROR_GLOW_ACCENT = {
  border: '#F43F5E',
  bg: 'rgba(180, 40, 60, 0.3)',
  glow: 'rgba(244, 63, 94, 0.3)',
};

// ═══════════════════════════════════════════════════════════════════════════════════
// Daily Challenge — deterministic rotation
//
// The grid must change at midnight Europe/Paris and be identical for every player that
// day, with no server actively "pushing" the change: every client independently derives
// the same puzzle from today's calendar date alone.
// ═══════════════════════════════════════════════════════════════════════════════════

// Today's date as YYYY-MM-DD in the Europe/Paris calendar, regardless of the visitor's own
// timezone/locale. Deliberately NOT `Date.toISOString()` (UTC-based) or `Date.getDate()`
// (browser-local) — either would rotate the daily puzzle at the wrong instant for players
// outside Paris time, and differently for different players.
const getParisDateStr = (d: Date = new Date()): string =>
  new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Europe/Paris',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d);

// Integer count of calendar days since a fixed epoch, computed purely from the Y/M/D of the
// Paris date string (never from a timezone-sensitive `Date` instant), so it's stable no
// matter where or when it's evaluated.
const daysSinceEpoch = (dateStr: string): number => {
  const [y, m, d] = dateStr.split('-').map(Number);
  return Math.floor(Date.UTC(y, m - 1, d) / 86400000);
};

// Small seeded PRNG (mulberry32) so the daily shuffle is reproducible from a plain integer
// seed — no external RNG dependency needed for a one-off deterministic shuffle.
const mulberry32 = (seed: number) => {
  let t = seed;
  return () => {
    t |= 0;
    t = (t + 0x6d2b79f5) | 0;
    let r = Math.imul(t ^ (t >>> 15), 1 | t);
    r = (r + Math.imul(r ^ (r >>> 7), 61 | r)) ^ r;
    return ((r ^ (r >>> 14)) >>> 0) / 4294967296;
  };
};

const seededShuffle = <T,>(arr: T[], seed: number): T[] => {
  const rng = mulberry32(seed);
  const result = [...arr];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

// Picks today's daily puzzle index out of a pool, without repeating a grid twice within the
// same "cycle" (one full pass through the pool — comfortably longer than a week, so no
// repeat within any 7-day window either), and without letting the last pick of one cycle
// land right next to the first pick of the next (no back-to-back repeat across the seam).
const pickDailyPoolIndex = (poolSize: number, dayIndex: number): number => {
  if (poolSize <= 1) return 0;
  const cycleIndex = Math.floor(dayIndex / poolSize);
  const positionInCycle = dayIndex % poolSize;
  const order = seededShuffle(
    Array.from({ length: poolSize }, (_, i) => i),
    cycleIndex + 1, // +1 so cycle 0 doesn't use seed 0
  );
  if (positionInCycle === 0 && cycleIndex > 0) {
    const prevOrder = seededShuffle(
      Array.from({ length: poolSize }, (_, i) => i),
      cycleIndex,
    );
    const prevLast = prevOrder[prevOrder.length - 1];
    if (order[0] === prevLast) {
      [order[0], order[1]] = [order[1], order[0]];
    }
  }
  return order[positionInCycle];
};

// ═══════════════════════════════════════════════════════════════════════════════════
// Daily Challenge — scoring
//
// Combines accuracy and speed into a single score with enough precision (ms-level timing,
// deliberately non-round constants) that two players almost never land on the exact same
// score. Constants are named and kept adjustable rather than inlined.
// ═══════════════════════════════════════════════════════════════════════════════════
const PENALITE_ERREUR = 137;
const PENALITE_MS = 0.0023;
const BONUS_SANS_FAUTE = 83;

const computeDailyScore = (errors: number, timeMs: number): number => {
  const raw =
    1000 - errors * PENALITE_ERREUR - timeMs * PENALITE_MS + (errors === 0 ? BONUS_SANS_FAUTE : 0);
  return Math.max(0, raw);
};

// Best score first; ties (near-impossible given ms-precision scoring, but not theoretically
// impossible) broken by whoever submitted first, so the board is always strictly ordered.
const sortLeaderboardEntries = <T extends { score: number; submittedAt: number }>(
  entries: T[],
): T[] => [...entries].sort((a, b) => b.score - a.score || a.submittedAt - b.submittedAt);

// ═══════════════════════════════════════════════════════════════════════════════════
// Result share image — generated once client-side on a hidden canvas, then reused as the
// same Blob for both the native Web Share sheet and the direct PNG download, so it's never
// rendered twice. Pure helpers (no React/component state) so they're easy to reason about
// in isolation; the component only supplies the already-resolved game data.
// ═══════════════════════════════════════════════════════════════════════════════════

const hexToRgba = (hex: string, alpha: number): string => {
  const clean = hex.replace('#', '');
  const n = parseInt(clean, 16);
  return `rgba(${(n >> 16) & 255}, ${(n >> 8) & 255}, ${n & 255}, ${alpha})`;
};

const drawRoundRect = (
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) => {
  const radius = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + radius, y);
  ctx.arcTo(x + w, y, x + w, y + h, radius);
  ctx.arcTo(x + w, y + h, x, y + h, radius);
  ctx.arcTo(x, y + h, x, y, radius);
  ctx.arcTo(x, y, x + w, y, radius);
  ctx.closePath();
};

const wrapCanvasText = (ctx: CanvasRenderingContext2D, text: string, maxWidth: number): string[] => {
  const words = text.split(' ');
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const attempt = current ? `${current} ${word}` : word;
    if (current && ctx.measureText(attempt).width > maxWidth) {
      lines.push(current);
      current = word;
    } else {
      current = attempt;
    }
  }
  if (current) lines.push(current);
  return lines;
};

// Best-effort font preload so canvas text doesn't silently fall back to the browser default
// before the game's actual webfonts finish downloading. Races against a short timeout —
// generating with system fonts is far better than hanging the share/download button forever.
const loadShareFonts = async (): Promise<void> => {
  if (!('fonts' in document)) return;
  const specs = [
    '700 40px "Playfair Display"',
    '700 56px "Playfair Display"',
    '700 46px "Playfair Display"',
    '600 22px "Inter"',
    '700 24px "Inter"',
    '700 26px "Inter"',
    '800 30px "Inter"',
  ];
  const ready = Promise.all(specs.map((spec) => document.fonts.load(spec).catch(() => null)));
  await Promise.race([
    Promise.all([ready, document.fonts.ready]),
    new Promise((resolve) => setTimeout(resolve, 1500)),
  ]);
};

const DIFFICULTY_SQUARE_COLORS: Record<'easy' | 'medium' | 'hard' | 'tricky', string> = {
  easy: '#ff5c39',
  medium: '#2ce8b5',
  hard: '#5b7cfa',
  tricky: '#8b5cf6',
};

interface ResultImageParams {
  gameMode: 'campaign' | 'daily';
  resultStatus: 'won' | 'lost' | null;
  guesses: string[][];
  puzzle: Puzzle;
  lives: number;
  dateStr: string;
  timerSeconds: number;
  dailyRunResult: { score: number; errors: number; flawless: boolean } | null;
  accent: { border: string; bg: string; glow: string };
  contextLabel: string;
}

// Builds the 9:16 result card (Instagram/TikTok Story ratio) and resolves it as a PNG Blob,
// or null if canvas isn't usable in this environment — callers fall back to the text/clipboard
// path in that case.
const generateResultShareImage = async (params: ResultImageParams): Promise<Blob | null> => {
  const W = 1080;
  const H = 1920;
  const canvas = document.createElement('canvas');
  canvas.width = W;
  canvas.height = H;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  await loadShareFonts();

  const { accent } = params;

  // Background: navy base + two accent-tinted radial glows, echoing .game-nebula.
  ctx.fillStyle = '#0b1120';
  ctx.fillRect(0, 0, W, H);
  const glowA = ctx.createRadialGradient(W * 0.82, H * 0.1, 0, W * 0.82, H * 0.1, W * 0.85);
  glowA.addColorStop(0, hexToRgba(accent.border, 0.35));
  glowA.addColorStop(1, 'rgba(11,17,32,0)');
  ctx.fillStyle = glowA;
  ctx.fillRect(0, 0, W, H);
  const glowB = ctx.createRadialGradient(W * 0.12, H * 0.92, 0, W * 0.12, H * 0.92, W * 0.7);
  glowB.addColorStop(0, hexToRgba(accent.border, 0.18));
  glowB.addColorStop(1, 'rgba(11,17,32,0)');
  ctx.fillStyle = glowB;
  ctx.fillRect(0, 0, W, H);

  // Card frame: translucent glassmorphism panel with a soft accent-colored halo.
  const pad = 64;
  ctx.save();
  ctx.shadowColor = hexToRgba(accent.border, 0.45);
  ctx.shadowBlur = 70;
  drawRoundRect(ctx, pad, pad, W - pad * 2, H - pad * 2, 44);
  ctx.fillStyle = 'rgba(26, 35, 56, 0.55)';
  ctx.fill();
  ctx.shadowBlur = 0;
  ctx.lineWidth = 3;
  ctx.strokeStyle = accent.border;
  ctx.stroke();
  ctx.restore();

  const contentX = pad + 64;
  const contentW = W - contentX * 2;
  const centerX = W / 2;
  let y = pad + 130;

  // Logo lockup (left-aligned): gold "C" badge + wordmark + tagline.
  ctx.beginPath();
  ctx.arc(contentX + 32, y, 32, 0, Math.PI * 2);
  ctx.fillStyle = '#c99a3c';
  ctx.fill();
  ctx.fillStyle = '#0b1120';
  ctx.font = '700 34px "Playfair Display", Georgia, serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('T', contentX + 32, y + 3);

  ctx.textAlign = 'left';
  ctx.textBaseline = 'alphabetic';
  ctx.fillStyle = '#c99a3c';
  ctx.font = '700 40px "Playfair Display", Georgia, serif';
  ctx.fillText('Trame', contentX + 82, y - 6);
  ctx.fillStyle = '#9aa3b8';
  ctx.font = '600 20px "Inter", sans-serif';
  ctx.fillText('C H A Q U E   M O T   C A C H E   U N   L I E N', contentX + 82, y + 26);

  y += 140;

  // Context badge pill (chapter/level or Défi du Jour + date), centered.
  const badgeLabel = params.contextLabel.toUpperCase();
  ctx.font = '700 24px "Inter", sans-serif';
  const badgeTextW = ctx.measureText(badgeLabel).width;
  const badgeW = badgeTextW + 64;
  const badgeH = 56;
  drawRoundRect(ctx, centerX - badgeW / 2, y, badgeW, badgeH, badgeH / 2);
  ctx.fillStyle = hexToRgba(accent.border, 0.18);
  ctx.fill();
  ctx.lineWidth = 2;
  ctx.strokeStyle = accent.border;
  ctx.stroke();
  ctx.fillStyle = '#ffffff';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText(badgeLabel, centerX, y + badgeH / 2 + 2);

  y += badgeH + 60;

  // Puzzle title, wrapped up to 2 lines.
  ctx.font = '700 56px "Playfair Display", Georgia, serif';
  ctx.fillStyle = '#f5f1e6';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'alphabetic';
  const titleLines = wrapCanvasText(ctx, params.puzzle.title, contentW - 40).slice(0, 2);
  titleLines.forEach((line, i) => {
    ctx.fillText(line, centerX, y + i * 66);
  });
  y += titleLines.length * 66 + 70;

  // Result grid: one row per guess, 4 squares colored by each word's own category difficulty
  // — a wrong guess naturally shows a mix of colors, exactly like the text/emoji share.
  const wordDifficulty = new Map<string, 'easy' | 'medium' | 'hard' | 'tricky'>();
  params.puzzle.cats.forEach((cat) => {
    cat.words.forEach((w) => wordDifficulty.set(w, cat.difficulty));
  });

  const squareSize = 84;
  const squareGap = 20;
  const gridW = squareSize * 4 + squareGap * 3;
  const gridStartX = centerX - gridW / 2;
  const rows = params.guesses.slice(0, 8);

  rows.forEach((guess, rowIdx) => {
    guess.forEach((word, colIdx) => {
      const diff = wordDifficulty.get(word) || 'easy';
      const sx = gridStartX + colIdx * (squareSize + squareGap);
      const sy = y + rowIdx * (squareSize + squareGap);
      drawRoundRect(ctx, sx, sy, squareSize, squareSize, 18);
      ctx.fillStyle = DIFFICULTY_SQUARE_COLORS[diff];
      ctx.fill();
    });
  });
  y += rows.length * (squareSize + squareGap) + 50;

  // Result headline.
  ctx.font = '700 46px "Playfair Display", Georgia, serif';
  ctx.fillStyle = params.resultStatus === 'won' ? '#f5f1e6' : '#f5f1e6';
  const headline =
    params.resultStatus === 'won'
      ? `Bravo ! Résolu en ${params.guesses.length} essai${params.guesses.length > 1 ? 's' : ''}`
      : 'Défaite honorable sur cette grille';
  wrapCanvasText(ctx, headline, contentW - 40)
    .slice(0, 2)
    .forEach((line, i) => {
      y += i === 0 ? 0 : 56;
      ctx.fillText(line, centerX, y);
    });
  y += 80;

  // Stat chips: erreurs always, then temps+score (daily) or tentatives (campaign).
  const chips: { value: string; label: string; highlight?: boolean }[] = [
    { value: String(4 - params.lives), label: 'ERREURS' },
  ];
  if (params.gameMode === 'daily') {
    chips.push({ value: params.timerSeconds ? formatShareTime(params.timerSeconds) : '--:--', label: 'TEMPS' });
    if (params.dailyRunResult) {
      chips.push({
        value: String(Math.round(params.dailyRunResult.score)),
        label: params.dailyRunResult.flawless ? 'SCORE ✦' : 'SCORE',
        highlight: true,
      });
    }
  } else {
    chips.push({ value: String(params.guesses.length), label: 'TENTATIVES' });
  }

  const chipGap = 24;
  const chipW = (contentW - chipGap * (chips.length - 1)) / chips.length;
  const chipH = 130;
  chips.forEach((chip, i) => {
    const cx = contentX + i * (chipW + chipGap);
    drawRoundRect(ctx, cx, y, chipW, chipH, 20);
    ctx.fillStyle = chip.highlight ? hexToRgba(accent.border, 0.16) : 'rgba(255,255,255,0.05)';
    ctx.fill();
    ctx.lineWidth = 2;
    ctx.strokeStyle = chip.highlight ? accent.border : 'rgba(255,255,255,0.1)';
    ctx.stroke();

    ctx.font = '800 40px "Inter", sans-serif';
    ctx.fillStyle = chip.highlight ? accent.border : '#f5f1e6';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'alphabetic';
    ctx.fillText(chip.value, cx + chipW / 2, y + chipH / 2 + 4);

    ctx.font = '700 18px "Inter", sans-serif';
    ctx.fillStyle = '#9aa3b8';
    ctx.fillText(chip.label, cx + chipW / 2, y + chipH / 2 + 40);
  });

  // CTA, anchored near the bottom of the card regardless of how tall the content above was.
  const ctaY = H - pad - 80;
  ctx.strokeStyle = 'rgba(255,255,255,0.1)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(contentX, ctaY - 36);
  ctx.lineTo(W - contentX, ctaY - 36);
  ctx.stroke();
  ctx.font = '600 26px "Inter", sans-serif';
  ctx.fillStyle = '#9aa3b8';
  ctx.textAlign = 'center';
  ctx.fillText('Jouez sur Trame !', centerX, ctaY);

  return new Promise((resolve) => canvas.toBlob((blob) => resolve(blob), 'image/png'));
};

const formatShareTime = (totalSeconds: number): string => {
  const mins = Math.floor(totalSeconds / 60);
  const secs = totalSeconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
};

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

  // Highest-numbered level of a chapter that's currently unlocked: the next level to play
  // (first uncompleted one), or the last level if the whole chapter is already completed.
  const getLastUnlockedLevelForChapter = (chapterId: number) => {
    const chPuzzles = PUZZLES.filter((p) => p.chapterId === chapterId).sort(
      (a, b) => a.levelId - b.levelId,
    );
    let lastUnlocked: (typeof chPuzzles)[number] | null = null;
    for (const p of chPuzzles) {
      const prevP = chPuzzles.find((item) => item.levelId === p.levelId - 1);
      const isLocked = p.levelId > 1 && (!prevP || !isLevelCompleted(prevP.id));
      if (isLocked) break;
      lastUnlocked = p;
    }
    return lastUnlocked;
  };

  const getCellThemeStyles = (
    isSelectedCell: boolean,
    isShakingCell: boolean,
    cellAccent?: { border: string; bg: string; glow: string } | null,
  ): { className: string; style?: React.CSSProperties } => {
    if (isShakingCell) {
      // Same glow-border language as a normal selection (translucent fill + soft halo), just
      // recolored to the error accent for the duration of the shake — no flat/opaque red fill.
      return {
        className: 'animate-shake rounded-xl text-white backdrop-blur-sm font-bold',
        style: {
          backgroundColor: ERROR_GLOW_ACCENT.bg,
          borderWidth: '2px',
          borderColor: ERROR_GLOW_ACCENT.border,
          boxShadow: `0 0 18px ${ERROR_GLOW_ACCENT.glow}`,
        },
      };
    }

    const skin = profile.selectedSkin || 'classic';

    if (skin === 'midnight') {
      return {
        className: isSelectedCell
          ? 'bg-[#EAEA10] text-[#1E1E24] border-transparent scale-95 shadow-sm font-bold'
          : 'bg-[#2E2E38] text-neutral-100 border-[#3E3E4C] hover:bg-[#3E3E4C] active:scale-95 shadow-xs shadow-black/20',
      };
    }
    if (skin === 'cafe') {
      return {
        className: isSelectedCell
          ? 'bg-[#584020] text-amber-50 border-transparent scale-95 shadow-xs font-bold'
          : 'bg-[#F4EBD0] text-[#584020] border-[#D6C5A0] hover:bg-[#EEDCB5] active:scale-95 shadow-2xs',
      };
    }
    if (skin === 'emerald') {
      return {
        className: isSelectedCell
          ? 'bg-[#BCE8C5] text-[#0E3A20] border-transparent scale-95 shadow-sm font-bold'
          : 'bg-[#0E3A20] text-emerald-100 border-[#185330] hover:bg-[#144b2a] active:scale-95 shadow-2xs',
      };
    }
    if (skin === 'royal') {
      return {
        className: isSelectedCell
          ? 'bg-[#EAB308] text-[#2A1542] border-transparent scale-95 shadow-sm font-bold'
          : 'bg-[#2A1542] text-amber-200 border-[#422566] hover:bg-[#381c57] active:scale-95 shadow-2xs',
      };
    }

    // "Illustrated book" direction: glassmorphism cards, structurally identical across every
    // chapter (or the Daily Challenge). Unselected look never changes; selected look pulls its
    // border/fill/glow color from the resolved accent (CHAPTER_CELL_ACCENTS or
    // DAILY_CHALLENGE_ACCENT) so each context gets its own tint without duplicating the effect.
    const accent = cellAccent;

    if (accent) {
      if (isSelectedCell) {
        return {
          className:
            'rounded-xl text-white backdrop-blur-sm scale-95 font-bold transition-all duration-200 ease-out',
          style: {
            backgroundColor: accent.bg,
            borderWidth: '2px',
            borderColor: accent.border,
            boxShadow: `0 0 20px ${accent.glow}`,
          },
        };
      }
      return {
        className:
          'rounded-xl bg-gradient-to-br from-[rgba(30,35,55,0.5)] to-[rgba(20,24,40,0.6)] text-navy-text font-bold border border-[rgba(255,255,255,0.08)] backdrop-blur-sm shadow-[0_2px_10px_rgba(0,0,0,0.15)] hover:border-[rgba(255,255,255,0.18)] active:scale-95 transition-all duration-200 ease-out',
      };
    }

    // Fallback for an unrecognized chapter id: fixed saturated indigo/gold selection.
    return {
      className: isSelectedCell
        ? 'bg-indigo text-navy-text border-2 border-[#8b7ff0] scale-95 font-bold'
        : 'bg-navy-light text-navy-text font-bold border border-navy-border hover:border-navy-muted active:scale-95',
    };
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
  // Recomputed on every render (so on every page load) straight from the real Europe/Paris
  // calendar date — the grid rotates automatically at midnight Paris time, no redeploy or
  // server push involved. dailyPuzzle is drawn from its own pool (dailyPuzzles.ts), never
  // from the campaign pool, so the two never overlap.
  const dateStr = getParisDateStr();
  const dayIndex = daysSinceEpoch(dateStr);
  const dailyPuzzle =
    DAILY_PUZZLES[pickDailyPoolIndex(DAILY_PUZZLES.length, dayIndex)] || DAILY_PUZZLES[0];

  // Current active puzzle object
  const puzzle = gameMode === 'campaign' ? campaignPuzzle : dailyPuzzle;

  // Chapter to reflect in the gameplay screen's ambient design (nebula, illustration).
  // Uses the chapter the player is browsing (selectedCampaignChapterId) rather than
  // puzzle.chapterId, which only updates once a level is actually clicked - otherwise the
  // previous chapter's look stays on screen while browsing a newly-opened chapter. Null
  // (no chapter chosen yet) falls back to the neutral default nebula, not a stale chapter.
  const displayChapterId = gameMode === 'campaign' ? selectedCampaignChapterId : puzzle.chapterId;

  // The glassmorphism accent driving this gameplay screen: the Daily Challenge's own ruby
  // everywhere a chapter's own accent would normally apply (word-cell selection, nebula,
  // corner illustration), falling back to the browsed/played chapter's accent in campaign mode.
  const gameplayAccent =
    gameMode === 'daily'
      ? DAILY_CHALLENGE_ACCENT
      : CHAPTER_CELL_ACCENTS[displayChapterId || 1] || CHAPTER_CELL_ACCENTS[1];

  // Anchors for the "jump to the game board" scroll — active-level-board is what's normally
  // visible; victory-board takes over once a level is won and the header hides itself.
  const activeLevelBoardRef = useRef<HTMLDivElement>(null);
  const victoryBoardRef = useRef<HTMLDivElement>(null);

  // Shared by every entry point that activates a level (level-picker cards, chapter cards,
  // prev/next chapter shortcuts, the post-victory "next level" button): smooth-scrolls the
  // game board to the top of the viewport. Double rAF instead of a fixed setTimeout — it
  // fires on the next paint after the state updates that reveal/refresh the board have
  // actually committed, rather than guessing a delay that could be too short (still hidden)
  // or too long (a noticeable pause before the scroll kicks in).
  const scrollToGameBoard = () => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        const el = activeLevelBoardRef.current || victoryBoardRef.current;
        el?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    });
  };

  // Instant, in-place level switch (no reload): resets selection, loads the target
  // puzzle, and keeps the current chapter untouched. Used by the level-picker's cards.
  const goToLevel = (target: Puzzle) => {
    playSfx(320, 'sine', 0.08);
    setSelectedWords([]);
    setActivePuzzleIndex(PUZZLES.findIndex((item) => item.id === target.id));
    setSelectedCampaignLevelId(target.id);
    // Reset gameEnded/resultStatus synchronously (matching whatever the async load
    // effect will confirm a moment later) instead of leaving the PREVIOUS level's
    // stale value in place for one extra render, which would otherwise briefly show
    // the wrong header/victory board before the effect catches up.
    const targetAlreadyCompleted = isLevelCompleted(target.id);
    setGameEnded(targetAlreadyCompleted);
    setResultStatus(targetAlreadyCompleted ? 'won' : null);
    localStorage.setItem('connexions_selected_level', target.id.toString());
    scrollToGameBoard();
  };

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

  // --- Top-level navigation (illustrated-book art direction: persistent header, no full-screen gate) ---
  const [activeSection, setActiveSection] = useState<'accueil' | 'campaign' | 'daily' | 'create'>(
    'accueil',
  );

  // --- Sidebar & UI Panel States ---
  const [isSidebarOpen, setIsSidebarOpen] = useState<boolean>(false);
  const [showRules, setShowRules] = useState<boolean>(false);
  const [showHistory, setShowHistory] = useState<boolean>(false);
  const [shakingCells, setShakingCells] = useState<string[]>([]);
  // Which "chances restantes" dot (1-4) just got extinguished, so it can pulse the error
  // accent briefly before settling into its dimmed/empty look — mirrors the card/banner shake.
  const [lostLifePoint, setLostLifePoint] = useState<number | null>(null);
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
    timeMs: number; // exact completion time, milliseconds
    errors: number;
    score: number; // computeDailyScore(errors, timeMs), floored at 0
    flawless: boolean; // errors === 0 — drives the "sans-faute" badge/bonus
    date: string;
    submittedAt: number; // Date.now() at submission — tie-breaker when scores collide
    isUser?: boolean;
  }

  const [dailyLeaderboard, setDailyLeaderboard] = useState<LeaderboardEntry[]>([]);
  // Snapshot of the current player's own just-submitted run, for the victory screen's score
  // stat box — `startedAt` keeps ticking as a live timestamp, so the score itself must be
  // captured once at submission time rather than recomputed on every later render.
  const [dailyRunResult, setDailyRunResult] = useState<{
    score: number;
    errors: number;
    flawless: boolean;
  } | null>(null);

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

      // Sweet French Jazzy/Lounge progression: Cmaj7 -> Am7 -> Dm7 -> G7
      const progression = [
        { bass: 65.41, chords: [130.81, 196.0, 246.94, 329.63] }, // C2, C3, G3, B3, E4
        { bass: 55.0, chords: [110.0, 164.81, 220.0, 261.63] }, // A1, A2, E3, A3, C4
        { bass: 73.42, chords: [146.83, 220.0, 293.66, 349.23] }, // D2, D3, A3, D4, F4
        { bass: 49.0, chords: [98.0, 146.83, 196.0, 246.94] }, // G1, G2, D3, G3, B3
      ];

      const STEP_DURATION = 0.315; // ~95 BPM upbeat swing
      const LOOKAHEAD_TIME = 0.1; // schedule up to 100ms of notes ahead on the audio clock
      const POLL_INTERVAL_MS = 25; // how often we check whether it's time to schedule more

      let step = 0;
      let chordIndex = 0;
      let nextStepTime = audioCtx.currentTime;

      // Custom synthesizer note generator helper
      const triggerSynthNote = (
        time: number,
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
        vibratoOsc.start(time);
        vibratoOsc.stop(time + attackTime + decayTime + 0.1);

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

        osc.start(time);
        osc.stop(time + attackTime + decayTime + 0.1);
      };

      // Schedules every sound for a single step at a precise, predetermined audio-clock time
      // (never "now") — this is what keeps the groove steady even if the poller below gets
      // delayed by main-thread work (a page transition, a heavy re-render, etc.).
      const scheduleStep = (stepToPlay: number, chordToPlay: number, time: number) => {
        const active = progression[chordToPlay];

        if (stepToPlay === 0 || stepToPlay === 4) {
          // Deep warm bass note
          triggerSynthNote(time, active.bass, 0.18, 0.08, 0.5);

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
          rimOsc.start(time);
          rimOsc.stop(time + 0.025);
        }

        if (stepToPlay === 2 || stepToPlay === 5) {
          // Play high melodic bells
          const melodyFreq = stepToPlay === 2 ? active.chords[3] * 1.5 : active.chords[2] * 2.0;
          triggerSynthNote(time, melodyFreq, 0.08, 0.04, 0.35);
        }

        if (stepToPlay === 1 || stepToPlay === 3 || stepToPlay === 6) {
          // Faint middle chord accompaniment
          const chordFreq = active.chords[stepToPlay % active.chords.length];
          triggerSynthNote(time, chordFreq, 0.09, 0.06, 0.25);
        }

        if (stepToPlay === 7) {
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

          shakerOsc.start(time);
          shakerOsc.stop(time + 0.025);
        }
      };

      // Frequent, lightweight poller (unlike the old per-note setInterval, its own timing
      // jitter doesn't matter) that tops up a short lookahead buffer of precisely-scheduled
      // notes. If the main thread stalls — e.g. during a page/section switch — and this poll
      // fires late, the `while` loop below simply schedules everything that fell within the
      // window in one pass; the notes themselves stay locked to the audio clock instead of
      // drifting, so the tempo never audibly slows or warps.
      schedulerIntervalRef.current = setInterval(() => {
        if (!musicEnabled || audioCtx.state === 'suspended') return;

        // If we've fallen far behind (long suspension, backgrounded tab), resync instead of
        // bursting through a long backlog of steps all at once.
        if (nextStepTime < audioCtx.currentTime) {
          nextStepTime = audioCtx.currentTime + 0.05;
        }

        while (nextStepTime < audioCtx.currentTime + LOOKAHEAD_TIME) {
          scheduleStep(step, chordIndex, nextStepTime);
          nextStepTime += STEP_DURATION;
          step = (step + 1) % 8;
          if (step === 0) {
            chordIndex = (chordIndex + 1) % progression.length;
          }
        }
      }, POLL_INTERVAL_MS);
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

  // Browsers create AudioContext in a "suspended" state until the page has received a user
  // gesture, so the ambient music context created on mount (before any interaction) starts
  // silent. handleUserGestureAudioTrigger() only fires from specific in-game action handlers,
  // which misses the common case of a player's first click landing somewhere else entirely
  // (nav, a card, the music button's own toggle). This listens for the very first pointer/key
  // interaction anywhere on the page, resumes whatever context already exists, then removes
  // itself — after which the browser's "sticky activation" means every future AudioContext
  // this page creates starts unsuspended too, so this only ever needs to run once.
  useEffect(() => {
    const events: (keyof WindowEventMap)[] = ['pointerdown', 'keydown', 'touchstart'];
    const unlockAudio = () => {
      if (audioCtxRef.current && audioCtxRef.current.state === 'suspended') {
        audioCtxRef.current.resume().catch(() => {});
      }
      // Whichever event fires first unlocks audio for good (sticky activation) — remove every
      // listener immediately instead of leaving the other two armed for the rest of the session.
      events.forEach((evt) => window.removeEventListener(evt, unlockAudio));
    };
    events.forEach((evt) => window.addEventListener(evt, unlockAudio));
    return () => {
      events.forEach((evt) => window.removeEventListener(evt, unlockAudio));
    };
  }, []);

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
    const parsed: LeaderboardEntry[] | null = savedBoard ? JSON.parse(savedBoard) : null;
    // Guard against a stale pre-score-system board still sitting in localStorage from an
    // earlier version of the app (old shape had `time`/`guessesCount`, no `score`).
    const isValidShape = !!parsed && parsed.every((e) => typeof e.score === 'number');

    if (parsed && isValidShape) {
      setDailyLeaderboard(parsed);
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

      // Shuffle name pool deterministically according to today's date index
      const seededScores: LeaderboardEntry[] = [];
      const count = 5;

      for (let i = 0; i < count; i++) {
        const nameIdx = (dayIndex + i * 7) % namesPool.length;
        // Plausible completion times (52s to 190s) and error counts (0 to 2), still
        // deterministic per day so every visitor sees the same mock board.
        const timeMs = (52 + ((dayIndex * (i + 1)) % 138)) * 1000 + ((dayIndex * 37 + i) % 1000);
        const errors = (dayIndex + i * 5) % 3;

        seededScores.push({
          name: namesPool[nameIdx],
          timeMs,
          errors,
          score: computeDailyScore(errors, timeMs),
          flawless: errors === 0,
          date: dateStr,
          submittedAt: i,
          isUser: false,
        });
      }

      const sorted = sortLeaderboardEntries(seededScores);
      setDailyLeaderboard(sorted);
      localStorage.setItem(boardKey, JSON.stringify(sorted));
    }
  }, [dateStr, dayIndex]);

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

        // Never resume a previous word selection: arriving on a level (new or unfinished)
        // always starts with nothing selected.
        setSelectedWords([]);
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
          setDailyRunResult(null);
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

  // Builds today's leaderboard entry for the current player and persists it — shared by every
  // win/DNF path (grid guess or typed final-category answer) so the score formula and storage
  // shape only live in one place. `errors` is the exact mistake count (4 - lives at the moment
  // of finishing); `won` controls the display name suffix and whether the sans-faute bonus can
  // apply (a DNF is never flawless, even with 0 mistakes recorded before running out of lives).
  const submitDailyLeaderboardEntry = (errors: number, won: boolean) => {
    const timeMs = startedAt ? Date.now() - startedAt : 0;
    const boardKey = `connexions_leaderboard_${dateStr}`;
    const currentBoard: LeaderboardEntry[] = JSON.parse(localStorage.getItem(boardKey) || '[]');

    const userEntry: LeaderboardEntry = {
      name: `${playerName} (${won ? 'Vous' : 'Échec'})`,
      timeMs,
      errors,
      score: won ? computeDailyScore(errors, timeMs) : 0,
      flawless: won && errors === 0,
      date: dateStr,
      submittedAt: Date.now(),
      isUser: true,
    };

    const newBoard = sortLeaderboardEntries([...currentBoard, userEntry]).slice(0, 7);
    setDailyLeaderboard(newBoard);
    localStorage.setItem(boardKey, JSON.stringify(newBoard));
    setDailyRunResult({ score: userEntry.score, errors, flawless: userEntry.flawless });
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
        submitDailyLeaderboardEntry(4 - lives, true);
      }
    } else {
      // Wrong answer
      playOneAwaySfx();
      const nextLives = lives - 1;
      setLives(nextLives);
      setLostLifePoint(lives);
      setTimeout(() => setLostLifePoint(null), 500);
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
          submitDailyLeaderboardEntry(4 - nextLives, false);
        }
      } else {
        setStatusMessage({ text: 'Pas tout à fait, réessayez !', type: 'error' });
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
      setStatusMessage({ text: 'Combinaison déjà essayée !', type: 'error' });
      setShakingCells(selectedWords);
      setTimeout(() => setShakingCells([]), 400);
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
          submitDailyLeaderboardEntry(4 - lives, true);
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
      setLostLifePoint(lives);
      setTimeout(() => setLostLifePoint(null), 500);
      setShakingCells(selectedWords);
      setTimeout(() => setShakingCells([]), 400);

      if (maxOverlap === 3) {
        playOneAwaySfx();
        setStatusMessage({ text: 'Un mot de trop ! Vous y êtes presque', type: 'error' });
      } else if (maxOverlap === 2) {
        playFailureSfx();
        setStatusMessage({ text: 'Vous avez trouvé la moitié', type: 'error' });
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
          submitDailyLeaderboardEntry(4 - nextLives, false);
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

  // Nebula glow color for the gameplay screen (screen 3), one distinct tone per real
  // chapter, matching that chapter's card accent (amber / rose / sky / indigo / emerald).
  const getChapterNebulaClass = (chapterId: number | null | undefined): string => {
    const nebulas = [
      'nebula-amber',
      'nebula-rose',
      'nebula-sky',
      'nebula-indigo',
      'nebula-emerald',
    ];
    if (!chapterId) return nebulas[0];
    return nebulas[(chapterId - 1) % nebulas.length];
  };

  // Chapter-tinted corner illustration for the gameplay screen: a small constellation
  // (dots + connecting lines, standing in for a real photo) plus a centerpiece motif
  // themed to the chapter's subject (books, grapes, travel, planet, quill).
  const getChapterIllustrationTheme = (
    chapterId: number | null | undefined,
  ): { accentText: string; Icon: typeof BookOpen | null } => {
    const themes: { accentText: string; Icon: typeof BookOpen | null }[] = [
      { accentText: 'text-accent', Icon: BookOpen }, // Ch1 - Les Fondations
      { accentText: 'text-rose-400', Icon: Grape }, // Ch2 - Délices & Terroir
      { accentText: 'text-sky-400', Icon: Compass }, // Ch3 - Art, Jeux & Voyage
      { accentText: 'text-indigo', Icon: null }, // Ch4 - Sciences & Cosmos (custom planet)
      { accentText: 'text-emerald-400', Icon: Feather }, // Ch5 - L'Art des Mots
    ];
    if (!chapterId) return themes[0];
    return themes[(chapterId - 1) % themes.length];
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

  // Glassmorphism treatment for a just-solved category band: translucent tinted fill +
  // lit border + soft glow (same principle as CHAPTER_CELL_ACCENTS), instead of the flat
  // saturated fill from getDifficultyColorStyles. Card text always stays light/cream; only
  // the small difficulty label picks up the accent color (instead of a solid badge).
  const getDifficultyGlowStyles = (
    diff: 'easy' | 'medium' | 'hard' | 'tricky',
  ): { cardStyle: React.CSSProperties; labelStyle: React.CSSProperties } => {
    const accent = DIFFICULTY_GLOW_ACCENTS[diff];
    return {
      cardStyle: {
        backgroundColor: accent.bg,
        borderWidth: '2px',
        borderColor: accent.border,
        boxShadow: `0 0 20px ${accent.glow}`,
      },
      labelStyle: { color: accent.border },
    };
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
  // Plain-text fallback shared by the clipboard fallback and the Web Share `text` field —
  // same Wordle-style emoji grid the app has always produced.
  const buildShareText = (): string => {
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
        ? `Trame • Chapitre ${Math.ceil(puzzle.id / 5)} - Niveau ${((puzzle.id - 1) % 5) + 1}\n`
        : `Trame • Défi du Jour du ${dateStr}\n`;

    const stats =
      resultStatus === 'won'
        ? `Résolu en ${guesses.length} essai(s) ! 🏆 ${
            gameMode === 'daily'
              ? `Temps : ${formatTime(timerSeconds)} • Score : ${
                  dailyRunResult ? Math.round(dailyRunResult.score) : '-'
                }`
              : ''
          }`
        : `Défaite honorable sur ce niveau d'élite. 🧠`;

    return `${header}${rowsString}${stats}\nJouez sur Trame !`;
  };

  // Last-resort fallback: copies the text result, used when native share is unavailable, is
  // rejected for a reason other than the user cancelling, or when the canvas image itself
  // couldn't be generated at all.
  const copyResultTextToClipboard = () => {
    navigator.clipboard
      .writeText(buildShareText())
      .then(() => {
        setStatusMessage({ text: 'Score copié dans le presse-papier !', type: 'success' });
      })
      .catch(() => {
        setStatusMessage({ text: 'Erreur lors de la copie du score.', type: 'error' });
      });
  };

  // Cache key covers everything that would change the rendered image; regenerating is cheap
  // to detect but not free to run, so this avoids re-drawing the same card on a second click.
  const resultImageCacheRef = useRef<{ key: string; blob: Blob } | null>(null);

  const getResultImageBlob = async (): Promise<Blob | null> => {
    const key = `${puzzle.id}|${gameMode}|${resultStatus}|${guesses.length}|${lives}|${dailyRunResult?.score ?? ''}`;
    if (resultImageCacheRef.current?.key === key) {
      return resultImageCacheRef.current.blob;
    }
    const contextLabel =
      gameMode === 'campaign'
        ? `${CHAPTERS.find((c) => c.id === puzzle.chapterId)?.name || `Chapitre ${puzzle.chapterId}`} • Niveau ${puzzle.levelId}`
        : `Défi du Jour • ${dateStr}`;

    const blob = await generateResultShareImage({
      gameMode: gameMode === 'daily' ? 'daily' : 'campaign',
      resultStatus,
      guesses,
      puzzle,
      lives,
      dateStr,
      timerSeconds,
      dailyRunResult,
      accent: gameplayAccent,
      contextLabel,
    });
    if (blob) {
      resultImageCacheRef.current = { key, blob };
    }
    return blob;
  };

  // Native share sheet with the generated image attached (Web Share API Level 2, `files`).
  // Falls back to the clipboard text when the API/file sharing isn't supported, or when
  // sharing fails for any reason other than the user simply dismissing the sheet.
  const handleNativeShareResult = async () => {
    playSfx(500, 'sine', 0.12);
    const blob = await getResultImageBlob();

    if (blob && typeof navigator.share === 'function') {
      const file = new File([blob], `trame-resultat-${dateStr}.png`, { type: 'image/png' });
      const canShareFiles =
        typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });

      if (canShareFiles) {
        try {
          await navigator.share({ files: [file], title: 'Trame', text: buildShareText() });
          return;
        } catch (err: any) {
          if (err?.name === 'AbortError') return; // user dismissed the sheet — not an error
          // any other failure falls through to the clipboard fallback below
        }
      }
    }

    copyResultTextToClipboard();
  };

  // Universal fallback button: always available (desktop included), saves the same PNG the
  // share sheet would send — handy for apps like Instagram/TikTok that want an upload from
  // the gallery rather than a direct share target.
  const handleDownloadResultImage = async () => {
    playSfx(420, 'sine', 0.1);
    const blob = await getResultImageBlob();
    if (!blob) {
      setStatusMessage({
        text: "Impossible de générer l'image, résultat copié à la place.",
        type: 'error',
      });
      copyResultTextToClipboard();
      return;
    }
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `trame-resultat-${dateStr}.png`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(url);
    setStatusMessage({ text: 'Image téléchargée !', type: 'success' });
  };

  // Switches the top-level header tab, keeping gameMode in sync for the campaign/daily play areas.
  const navigateTo = (section: 'accueil' | 'campaign' | 'daily' | 'create') => {
    playSfx(320, 'sine', 0.12);
    if (section === 'campaign' || section === 'daily') {
      setGameMode(section);
    }
    if (section === 'campaign') {
      // Navigating to Campagne from the nav always lands on the chapter selection
      // dashboard, rather than resuming whichever chapter/level was last browsed.
      setSelectedCampaignChapterId(null);
      localStorage.removeItem('connexions_selected_chapter');
      setSelectedCampaignLevelId(null);
      localStorage.removeItem('connexions_selected_level');
    }
    setActiveSection(section);
    // First real user gesture on the page: reliably unlocks the Web Audio context.
    handleUserGestureAudioTrigger();
  };

  return (
    <div className="min-h-screen bg-[#F6F5F0] text-neutral-900 pb-16 flex flex-col items-center">
      {/* 1. Global Navigation Bar Header ("illustrated book" art direction) */}
      <nav className="w-full bg-navy/95 backdrop-blur-sm border-b border-white/10 px-4 sm:px-6 py-3 sticky top-0 z-40 font-sans">
        <div className="max-w-7xl mx-auto flex flex-wrap sm:flex-nowrap items-center justify-between gap-y-2 gap-x-4">
          {/* Logo */}
          <div
            className="flex items-center gap-2.5 cursor-pointer shrink-0"
            onClick={() => navigateTo('accueil')}
            title="Retour à l'accueil"
          >
            <div className="w-9 h-9 rounded-full bg-gold flex items-center justify-center text-navy font-editorial font-bold text-lg shrink-0">
              T
            </div>
            <div className="leading-tight">
              <div className="font-editorial font-bold text-lg text-gold tracking-wide">
                Trame
              </div>
              <div className="text-[8px] text-navy-muted uppercase tracking-[0.15em] font-sans font-semibold -mt-0.5">
                Chaque mot cache un lien
              </div>
            </div>
          </div>

          {/* Central navigation tabs */}
          <div className="hidden lg:flex items-center gap-1 bg-navy-light/40 rounded-full p-1 shrink-0">
            {(
              [
                { id: 'accueil', label: 'Accueil' },
                { id: 'campaign', label: 'Campagne' },
                { id: 'daily', label: 'Défi du Jour' },
                { id: 'create', label: 'Créer une grille' },
              ] as const
            ).map((tab) => (
              <button
                key={tab.id}
                onClick={() => navigateTo(tab.id)}
                className={`px-4 py-2 rounded-full text-xs font-semibold transition-all cursor-pointer ${
                  activeSection === tab.id
                    ? 'bg-navy-light/60 border border-white/10 text-navy-text'
                    : 'text-navy-muted hover:text-navy-text'
                }`}
              >
                {tab.label}
              </button>
            ))}
          </div>

          {/* Right cluster: status badges, controls, profile */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Hearts / Illimités badge */}
            <div
              className="hidden sm:flex items-center gap-1.5 bg-rose-500/15 border border-rose-500/30 px-2.5 py-1.5 rounded-full text-xs font-bold text-rose-300 select-none"
              title="Vos cœurs de campagne (Illimités)"
            >
              <Heart className="w-3.5 h-3.5 fill-rose-300" />
              <span>Illimités (∞)</span>
            </div>

            {/* Ambient Music Button */}
            <button
              onClick={() => setMusicEnabled(!musicEnabled)}
              className={`p-2 rounded-full transition-all cursor-pointer ${
                musicEnabled ? 'text-gold' : 'text-navy-muted hover:text-navy-text'
              }`}
              title={
                musicEnabled
                  ? "Désactiver la musique d'ambiance"
                  : "Musique d'ambiance lofi interactive"
              }
            >
              <Music
                className={musicEnabled ? 'w-4.5 h-4.5 animate-spin' : 'w-4.5 h-4.5'}
                style={{ animationDuration: '6s' }}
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
              className={`p-2 rounded-full transition-all cursor-pointer ${
                soundEffectsEnabled ? 'text-navy-text' : 'text-navy-muted'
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
              className="p-2 rounded-full text-navy-muted hover:text-navy-text transition-all cursor-pointer"
              title="Règles du jeu"
            >
              <HelpCircle className="w-4.5 h-4.5" />
            </button>

            {/* Sidebar toggle for word definitions */}
            <button
              onClick={() => setIsSidebarOpen(!isSidebarOpen)}
              className={`p-2 rounded-full transition-all cursor-pointer ${
                isSidebarOpen ? 'text-gold' : 'text-navy-muted hover:text-navy-text'
              }`}
              title="Ouvrir le dictionnaire"
            >
              <BookOpen className="w-4.5 h-4.5" />
            </button>

            {/* Notification bell (decorative placeholder) */}
            <button
              className="relative p-2 rounded-full text-navy-muted hover:text-navy-text transition-all cursor-pointer"
              title="Notifications"
            >
              <Bell className="w-4.5 h-4.5" />
              <span className="absolute top-1.5 right-1.5 w-1.5 h-1.5 rounded-full bg-rose-400" />
            </button>

            {/* Profile / Auth */}
            {!currentUser && (
              <button
                onClick={() => {
                  playSfx(400, 'sine', 0.1);
                  setShowAuthModal(true);
                }}
                className="hidden sm:flex items-center gap-1 bg-gold hover:opacity-90 text-navy px-3 py-1.5 rounded-full text-[10px] font-bold uppercase tracking-wider transition-all active:scale-95 cursor-pointer shrink-0"
                title="Sauvegardez vos progrès"
              >
                <LogIn className="w-3 h-3" />
                <span>Connexion</span>
              </button>
            )}
            <button
              onClick={() => {
                playSfx(380, 'sine', 0.1);
                setShowProfile(true);
              }}
              className="flex items-center gap-1.5 bg-navy-light/60 hover:bg-navy-light/80 border border-white/10 pl-1 pr-2.5 py-1 rounded-full text-xs font-semibold text-navy-text transition-all active:scale-95 cursor-pointer shrink-0"
              title="Ouvrir mon Espace Profil"
            >
              <span
                className="w-7 h-7 rounded-full bg-navy-border flex items-center justify-center text-sm select-none"
                role="img"
                aria-label="avatar"
              >
                {profile.avatar}
              </span>
              <span className="truncate max-w-20 hidden md:inline">{profile.name}</span>
              <ChevronDown className="w-3.5 h-3.5 text-navy-muted hidden md:inline" />
            </button>
          </div>
        </div>

        {/* Nav tabs, mobile row */}
        <div className="lg:hidden max-w-7xl mx-auto flex items-center gap-1 bg-navy-light/40 rounded-full p-1 mt-3 overflow-x-auto">
          {(
            [
              { id: 'accueil', label: 'Accueil' },
              { id: 'campaign', label: 'Campagne' },
              { id: 'daily', label: 'Défi' },
              { id: 'create', label: 'Créer' },
            ] as const
          ).map((tab) => (
            <button
              key={tab.id}
              onClick={() => navigateTo(tab.id)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-all cursor-pointer ${
                activeSection === tab.id
                  ? 'bg-navy-light/60 border border-white/10 text-navy-text'
                  : 'text-navy-muted hover:text-navy-text'
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>
      </nav>

      {/* 2. Main content block - flex layout supporting the side dictionary nicely */}
      <div className="w-full max-w-[100rem] mx-auto px-4 mt-6 flex flex-col lg:flex-row gap-8 items-start relative justify-center">
        {activeSection === 'accueil' && (
          <div className="w-full max-w-[1440px] mx-auto rounded-2xl overflow-hidden border border-navy-border xl:flex xl:items-stretch">
            {/* Ambiance photo, shown as a top banner on mobile/tablet (image above the text) */}
            <div className="relative h-52 sm:h-72 xl:hidden">
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${accueilPhoto})` }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-navy via-navy/50 to-navy/10" />
            </div>

            {/* Left column: content, dark navy hero */}
            <div className="relative bg-navy px-6 sm:px-10 py-10 sm:py-14 xl:w-[43%] xl:shrink-0 xl:flex xl:flex-col xl:justify-center overflow-hidden">
              {/* Subtle warm glow, echoing the photo's light without needing a second image */}
              <div
                className="absolute inset-0 pointer-events-none"
                style={{
                  background:
                    'radial-gradient(ellipse 70% 50% at 15% 0%, rgba(226,147,63,0.14), transparent 70%)',
                }}
              />

              <div className="relative">
                <h1 className="font-editorial font-bold text-4xl sm:text-5xl text-navy-text leading-tight max-w-lg">
                  Chaque mot
                  <br />
                  cache un <span className="text-accent">lien</span>.
                </h1>
                <p className="font-sans text-navy-muted text-sm sm:text-base mt-4 max-w-md leading-relaxed">
                  Regroupez 4 mots qui partagent un point commun, trouvez toutes les connexions et
                  remportez la grille !
                </p>

                <button
                  onClick={() => navigateTo('campaign')}
                  className="mt-7 w-full sm:w-[85%] inline-flex items-center justify-center gap-2 bg-accent hover:opacity-90 text-navy font-bold px-6 py-3.5 rounded-full text-sm transition-all active:scale-95 cursor-pointer"
                >
                  Jouer maintenant
                  <ChevronRight className="w-4 h-4" />
                </button>

                {/* Secondary nav cards, stacked, glassmorphism */}
                <div className="flex flex-col gap-3 mt-8 w-full sm:w-[85%]">
                  <button
                    onClick={() => navigateTo('campaign')}
                    className="flex items-center gap-3 bg-navy-light/60 backdrop-blur-sm border border-white/10 rounded-xl p-4 text-left hover:-translate-y-0.5 transition-all cursor-pointer"
                  >
                    <span className="w-9 h-9 rounded-full bg-accent/15 flex items-center justify-center shrink-0">
                      <BookOpen className="w-4.5 h-4.5 text-accent" />
                    </span>
                    <div>
                      <div className="font-sans font-bold text-navy-text text-sm">Campagne</div>
                      <div className="text-navy-muted text-xs mt-0.5">
                        {CHAPTERS.length} chapitres à explorer
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => navigateTo('daily')}
                    className="flex items-center gap-3 bg-navy-light/60 backdrop-blur-sm border border-white/10 rounded-xl p-4 text-left hover:-translate-y-0.5 transition-all cursor-pointer"
                  >
                    <span className="w-9 h-9 rounded-full bg-accent/15 flex items-center justify-center shrink-0">
                      <Calendar className="w-4.5 h-4.5 text-accent" />
                    </span>
                    <div>
                      <div className="font-sans font-bold text-navy-text text-sm">Défi du Jour</div>
                      <div className="text-navy-muted text-xs mt-0.5">
                        Un nouveau défi chaque jour
                      </div>
                    </div>
                  </button>
                  <button
                    onClick={() => navigateTo('create')}
                    className="flex items-center gap-3 bg-navy-light/60 backdrop-blur-sm border border-white/10 rounded-xl p-4 text-left hover:-translate-y-0.5 transition-all cursor-pointer"
                  >
                    <span className="w-9 h-9 rounded-full bg-accent/15 flex items-center justify-center shrink-0">
                      <PenSquare className="w-4.5 h-4.5 text-accent" />
                    </span>
                    <div>
                      <div className="font-sans font-bold text-navy-text text-sm">
                        Créer une grille
                      </div>
                      <div className="text-navy-muted text-xs mt-0.5">
                        Laissez libre cours à votre imagination
                      </div>
                    </div>
                  </button>
                </div>

                {/* Stats banner */}
                <div className="grid grid-cols-3 divide-x divide-white/10 border border-white/10 bg-white/5 rounded-xl mt-8 w-full sm:w-[85%]">
                  {[
                    { value: '12 450', label: 'joueurs' },
                    { value: '3,2M', label: 'parties jouées' },
                    { value: '25K', label: 'grilles créées' },
                  ].map((stat) => (
                    <div key={stat.label} className="text-center py-4">
                      <div className="font-editorial font-bold text-xl sm:text-2xl text-navy-text">
                        {stat.value}
                      </div>
                      <div className="text-navy-muted text-[10px] mt-1 uppercase tracking-wide">
                        {stat.label}
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Right column: ambiance photo, full height, desktop only */}
            <div className="hidden xl:block relative xl:w-[57%]">
              <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: `url(${accueilPhoto})` }}
              />
              <div className="absolute inset-0 bg-gradient-to-r from-navy via-navy/15 to-transparent" />
            </div>
          </div>
        )}

        {activeSection === 'create' && (
          <div className="w-full max-w-lg mx-auto flex flex-col items-center justify-center py-20 text-center bg-cream-card border border-cream-border rounded-2xl">
            <span className="text-4xl mb-3">✍️</span>
            <h2 className="font-editorial font-bold text-2xl text-cream-text">Créer une grille</h2>
            <p className="text-cream-muted text-sm mt-2 max-w-sm">
              Bientôt disponible : composez vos propres grilles de mots et partagez-les.
            </p>
          </div>
        )}

        {/* Play game section */}
        {(activeSection === 'campaign' || activeSection === 'daily') && (
          <div className="w-full lg:max-w-4xl xl:max-w-6xl mx-auto flex flex-col items-center bg-[#0A0A0A] rounded-2xl p-4 sm:p-6">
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
                  Toutes vos forces de campagne littéraire se sont évanouies. Vous devez attendre
                  pour que vos cœurs se régénèrent afin de repartir à l'écriture.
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
                      {CHAPTERS.find((c) => c.id === chapterFinishedSuccess)?.name?.split(
                        ' : ',
                      )[1] || `Chapitre ${chapterFinishedSuccess}`}
                    </h2>

                    <p className="text-neutral-600 text-xs mt-3 italic max-w-md">
                      "Une œuvre accomplie avec prestance et intelligence." Vos succès ont été
                      validés définitivement.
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
                  /* 1. CHAPTERS SELECTION DASHBOARD ("illustrated book" art direction) */
                  <div className="w-full flex flex-col items-center animate-fadeIn font-sans bg-cream rounded-2xl p-4 sm:p-6">
                    <div className="w-full flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 mb-4">
                      <div className="flex items-center gap-3">
                        <Sparkles className="w-6 h-6 text-accent shrink-0" />
                        <div>
                          <h2 className="font-editorial font-bold text-2xl text-cream-text">
                            Choisissez votre chapitre
                          </h2>
                          <p className="text-cream-muted text-sm mt-0.5 max-w-md">
                            Parcourez les univers et relevez tous les défis.
                          </p>
                        </div>
                      </div>

                      {/* Total Stars Counter */}
                      <div className="flex items-center gap-2 bg-cream-card border border-cream-border px-4 py-2.5 rounded-xl shrink-0 select-none">
                        <Star className="w-5 h-5 text-gold fill-gold" />
                        <div className="text-left font-sans">
                          <span className="text-lg font-bold text-cream-text">
                            {currentTotalStars}
                          </span>
                          <span className="text-xs text-cream-muted"> / 75</span>
                          <div className="text-[9px] uppercase tracking-widest text-cream-muted font-bold leading-none mt-0.5">
                            Étoiles totales
                          </div>
                        </div>
                      </div>
                    </div>

                    {/* Filter bar (decorative for now) */}
                    <div className="w-full flex items-center gap-3 mb-4">
                      <span className="flex items-center gap-1.5 bg-cream-card border border-cream-border rounded-lg px-3 py-1.5 text-xs font-semibold text-cream-text">
                        Tous les chapitres
                        <ChevronDown className="w-3.5 h-3.5 text-cream-muted" />
                      </span>
                      <span className="flex items-center gap-1.5 bg-cream-card border border-cream-border rounded-lg px-3 py-1.5 text-xs font-semibold text-cream-text">
                        Ordre chronologique
                        <ChevronDown className="w-3.5 h-3.5 text-cream-muted" />
                      </span>
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 sm:gap-4 w-full">
                      {CHAPTERS.map((ch) => {
                        // Chapter statistics
                        const chPuzzles = PUZZLES.filter((p) => p.chapterId === ch.id);
                        const solvedCount = chPuzzles.filter((p) =>
                          completedLevels.includes(p.id),
                        ).length;

                        // Illustration-stand-in gradients, one warm mood per chapter. Replace the
                        // background-image below with a real photo (url(...)) once available.
                        const chapterIllustrations = [
                          'from-amber-700 via-amber-800 to-stone-900', // Les Fondations
                          'from-rose-700 via-rose-800 to-stone-900', // Délices & Terroir
                          'from-sky-500 via-sky-700 to-indigo-900', // Art, Jeux & Voyage
                          'from-indigo-800 via-violet-900 to-slate-950', // Sciences & Cosmos
                          'from-yellow-600 via-amber-700 to-stone-900', // L'Art des Mots
                        ];
                        const illustration =
                          chapterIllustrations[(ch.id - 1) % chapterIllustrations.length];

                        // One distinct accent color per chapter (star, progress bar)
                        const chapterCardAccents = [
                          { text: 'text-accent', fill: 'fill-accent', bg: 'bg-accent' },
                          { text: 'text-rose-400', fill: 'fill-rose-400', bg: 'bg-rose-400' },
                          { text: 'text-sky-400', fill: 'fill-sky-400', bg: 'bg-sky-400' },
                          { text: 'text-indigo', fill: 'fill-indigo', bg: 'bg-indigo' },
                          {
                            text: 'text-emerald-400',
                            fill: 'fill-emerald-400',
                            bg: 'bg-emerald-400',
                          },
                        ];
                        const accent = chapterCardAccents[(ch.id - 1) % chapterCardAccents.length];

                        return (
                          <div
                            key={ch.id}
                            onClick={() => {
                              playSfx(240 + ch.id * 30, 'sine', 0.1);
                              setSelectedCampaignChapterId(ch.id);
                              localStorage.setItem('connexions_selected_chapter', ch.id.toString());
                              // Jump straight into the last unlocked level of this chapter,
                              // instead of stopping at the level picker. Reset selection
                              // immediately since activePuzzleIndex may not change value
                              // (e.g. re-entering the same chapter), which would otherwise
                              // leave the load effect from re-firing and clearing it.
                              const targetLevel = getLastUnlockedLevelForChapter(ch.id);
                              if (targetLevel) {
                                setSelectedWords([]);
                                setActivePuzzleIndex(
                                  PUZZLES.findIndex((item) => item.id === targetLevel.id),
                                );
                                setSelectedCampaignLevelId(targetLevel.id);
                                localStorage.setItem(
                                  'connexions_selected_level',
                                  targetLevel.id.toString(),
                                );
                                scrollToGameBoard();
                              }
                            }}
                            className="relative aspect-[16/11] sm:aspect-[3/2] rounded-xl overflow-hidden text-left transition-all duration-200 cursor-pointer group hover:-translate-y-0.5 hover:shadow-xl"
                          >
                            {/* Full-bleed illustration: real photo where available, gradient placeholder otherwise */}
                            {CHAPTER_PHOTOS[ch.id] ? (
                              <div
                                className="absolute inset-0 bg-cover bg-center transition-transform duration-300 group-hover:scale-105"
                                style={{ backgroundImage: `url(${CHAPTER_PHOTOS[ch.id]})` }}
                              />
                            ) : (
                              <div
                                className={`absolute inset-0 bg-gradient-to-br ${illustration} transition-transform duration-300 group-hover:scale-105`}
                              />
                            )}
                            {/* Readability scrim */}
                            <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-black/10" />

                            {/* Chapter badge */}
                            <span className="absolute top-2.5 left-2.5 text-[9px] uppercase tracking-widest font-bold text-white/90 bg-black/30 backdrop-blur-sm px-2 py-0.5 rounded-full">
                              Chapitre {ch.id}
                            </span>

                            {/* Content overlay */}
                            <div className="absolute inset-x-0 bottom-0 p-3 sm:p-3.5 flex flex-col">
                              <h3 className="font-editorial font-bold text-base sm:text-lg text-white leading-tight line-clamp-1">
                                {ch.name.split(' : ')[1]}
                              </h3>
                              <p className="text-white/75 text-[11px] mt-1 line-clamp-1 leading-relaxed">
                                {ch.description}
                              </p>

                              <div className="flex items-center justify-between mt-2">
                                <div className="flex items-center gap-1.5">
                                  <Star className={`w-3.5 h-3.5 ${accent.text} ${accent.fill}`} />
                                  <span className="text-[11px] font-bold text-white">
                                    {solvedCount} / 5
                                  </span>
                                </div>
                                <span className="text-[11px] font-bold text-gold flex items-center gap-1 group-hover:underline">
                                  Ouvrir
                                  <ArrowRight className="w-3 h-3" />
                                </span>
                              </div>
                              <div className="w-full bg-white/20 h-1 rounded-full overflow-hidden mt-1.5">
                                <div
                                  className={`h-full rounded-full ${accent.bg} transition-all duration-500`}
                                  style={{ width: `${(solvedCount / 5) * 100}%` }}
                                />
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
                      const ChapterIcon = CHAPTER_ICONS[(ch.id - 1) % CHAPTER_ICONS.length];
                      // Reuse the same per-chapter accent config as the word-grid's glass cards
                      // (CHAPTER_CELL_ACCENTS) instead of a separate color definition here.
                      const accent = CHAPTER_CELL_ACCENTS[ch.id] || CHAPTER_CELL_ACCENTS[1];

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
                              className="flex items-center justify-center p-3 rounded-lg shrink-0 select-none border backdrop-blur-sm"
                              style={{
                                backgroundColor: accent.glow,
                                borderColor: `${accent.border}40`,
                              }}
                            >
                              <ChapterIcon
                                className="w-9 h-9"
                                style={{ color: accent.border }}
                                strokeWidth={1.5}
                              />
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
                          <div className="bg-noir-bg border border-noir-border rounded-lg p-3">
                            <div className="flex justify-between items-center mb-2">
                              <h3 className="text-[10px] font-ui tracking-wider text-noir-muted uppercase font-bold">
                                Sélectionnez une Grille :
                              </h3>
                              {solvedCount < 5 && (
                                <span
                                  className="text-[9.5px] font-ui px-2.5 py-0.5 border rounded-md font-bold"
                                  style={{
                                    color: accent.border,
                                    backgroundColor: accent.glow,
                                    borderColor: `${accent.border}40`,
                                  }}
                                >
                                  🔒 Résolvez chaque niveau pour débloquer le suivant
                                </span>
                              )}
                            </div>

                            {/* Level cards grid: same glassmorphism + glow language as the word
                                grid's own cards. No mini-grid icon - just label, title, status. */}
                            <div className="grid grid-cols-2 sm:grid-cols-5 gap-2">
                              {chPuzzles.map((p) => {
                                const isCompleted = isLevelCompleted(p.id);
                                const isBoss = p.levelId === 5;
                                const prevP = chPuzzles.find(
                                  (item) => item.levelId === p.levelId - 1,
                                );
                                const isLocked =
                                  p.levelId > 1 && (!prevP || !isLevelCompleted(prevP.id));
                                const isAvailable = !isLocked && !isCompleted;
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
                                      goToLevel(p);
                                    }}
                                    style={
                                      isCompleted
                                        ? {
                                            backgroundColor: accent.bg,
                                            borderWidth: '2px',
                                            borderColor: accent.border,
                                            boxShadow: `0 0 20px ${accent.glow}`,
                                          }
                                        : undefined
                                    }
                                    className={`relative flex flex-col justify-between gap-1.5 min-h-[76px] rounded-[14px] p-2.5 text-left border backdrop-blur-sm transition-all duration-200 ease-out ${
                                      isLocked
                                        ? 'bg-white/[0.02] border-white/[0.06] text-noir-muted cursor-not-allowed opacity-60'
                                        : isCompleted
                                          ? 'text-white'
                                          : `bg-white/[0.06] border-white/15 text-navy-text hover:border-white/25 hover:brightness-110 hover:-translate-y-0.5 cursor-pointer${isAvailable ? ' level-pulse-border' : ''}`
                                    }`}
                                  >
                                    <div className="flex items-center justify-between">
                                      <span className="text-[9px] uppercase tracking-widest font-bold opacity-75">
                                        Niveau {p.levelId}
                                        {isBoss ? ' · Boss' : ''}
                                      </span>
                                      {isLocked ? (
                                        <Lock
                                          className="w-3.5 h-3.5"
                                          style={{ color: `${accent.border}66` }}
                                        />
                                      ) : isCompleted ? (
                                        <Check className="w-4 h-4" />
                                      ) : isBoss ? (
                                        <span className="text-xs" title="Boss du Chapitre !">
                                          💀
                                        </span>
                                      ) : null}
                                    </div>

                                    <div>
                                      <span className="font-sans font-bold text-xs line-clamp-2">
                                        {p.title}
                                      </span>
                                      {!isLocked && levelStars > 0 && (
                                        <div className="flex gap-0.5 mt-1">
                                          {[1, 2, 3].map((sIdx) => (
                                            <span
                                              key={sIdx}
                                              className={
                                                sIdx <= levelStars ? 'text-gold text-xs' : 'text-xs'
                                              }
                                              style={
                                                sIdx <= levelStars
                                                  ? { textShadow: '0 0 4px rgba(201,154,60,0.7)' }
                                                  : undefined
                                              }
                                            >
                                              {sIdx <= levelStars ? '★' : '☆'}
                                            </span>
                                          ))}
                                        </div>
                                      )}
                                    </div>
                                  </button>
                                );
                              })}
                            </div>
                          </div>

                          {/* Fast chapter swap navigation row */}
                          <div className="flex items-center justify-between mt-3 border-t border-noir-border pt-3 text-xs font-semibold text-noir-muted w-full mb-1">
                            <button
                              disabled={ch.id === 1}
                              onClick={() => {
                                playSfx(200, 'sine', 0.1);
                                setSelectedCampaignChapterId(ch.id - 1);
                                localStorage.setItem(
                                  'connexions_selected_chapter',
                                  (ch.id - 1).toString(),
                                );
                                const targetLevel = getLastUnlockedLevelForChapter(ch.id - 1);
                                setSelectedWords([]);
                                if (targetLevel) {
                                  setActivePuzzleIndex(
                                    PUZZLES.findIndex((item) => item.id === targetLevel.id),
                                  );
                                  setSelectedCampaignLevelId(targetLevel.id);
                                  localStorage.setItem(
                                    'connexions_selected_level',
                                    targetLevel.id.toString(),
                                  );
                                  scrollToGameBoard();
                                } else {
                                  setSelectedCampaignLevelId(null);
                                  localStorage.removeItem('connexions_selected_level');
                                }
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
                                  className="h-full transition-all duration-300"
                                  style={{
                                    width: `${(solvedCount / 5) * 100}%`,
                                    backgroundColor: accent.border,
                                  }}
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
                                const targetLevel = getLastUnlockedLevelForChapter(ch.id + 1);
                                setSelectedWords([]);
                                if (targetLevel) {
                                  setActivePuzzleIndex(
                                    PUZZLES.findIndex((item) => item.id === targetLevel.id),
                                  );
                                  setSelectedCampaignLevelId(targetLevel.id);
                                  localStorage.setItem(
                                    'connexions_selected_level',
                                    targetLevel.id.toString(),
                                  );
                                  scrollToGameBoard();
                                } else {
                                  setSelectedCampaignLevelId(null);
                                  localStorage.removeItem('connexions_selected_level');
                                }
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
              /* DAILY CHALLENGE MODE SECTION — dark glassmorphism, tinted with the Daily
                 Challenge's own ruby accent (DAILY_CHALLENGE_ACCENT), same translucent-glow
                 language as the rest of the game instead of the old flat cream/amber card. */
              <div className="w-full flex flex-col items-center text-center">
                <div
                  className="border-2 rounded-3xl p-5 w-full relative overflow-hidden backdrop-blur-sm"
                  style={{
                    backgroundColor: 'rgba(20, 12, 14, 0.55)',
                    borderColor: DAILY_CHALLENGE_ACCENT.border,
                    boxShadow: `0 0 28px ${DAILY_CHALLENGE_ACCENT.glow}`,
                  }}
                >
                  {/* Floating glow decoration */}
                  <span
                    className="absolute top-0 right-0 w-24 h-24 rounded-full blur-xl pointer-events-none"
                    style={{ backgroundColor: DAILY_CHALLENGE_ACCENT.glow }}
                  />

                  <span
                    className="text-[10px] font-mono font-black uppercase px-3 py-1 rounded-full mb-1.5 inline-block tracking-wider border"
                    style={{
                      backgroundColor: DAILY_CHALLENGE_ACCENT.bg,
                      borderColor: DAILY_CHALLENGE_ACCENT.border,
                      color: '#fff',
                    }}
                  >
                    ⚡ Mode Défi Chronométré ⚡
                  </span>

                  <h2 className="font-editorial font-bold text-2xl text-navy-text mt-2 flex items-center justify-center gap-1.5">
                    La Grille du Jour
                  </h2>

                  <p className="text-navy-muted text-xs mt-1 font-semibold">
                    Une grille unique, un score à inscrire au Panthéon. Changement quotidien
                    automatique.
                  </p>

                  {/* Ticking Stop Watch */}
                  <div className="flex items-center justify-center gap-2 mt-4 bg-navy/70 text-navy-text py-2.5 px-5 rounded-2xl max-w-xs mx-auto border border-white/10">
                    <Clock
                      className={`w-5 h-5 ${timerRunning ? 'animate-pulse' : ''}`}
                      style={{ color: DAILY_CHALLENGE_ACCENT.border }}
                    />
                    <span className="font-mono text-xl font-bold tracking-widest text-navy-text">
                      {formatTime(timerSeconds)}
                    </span>
                    <span className="text-navy-muted text-[10px] border-l border-white/10 pl-2 font-mono ml-1 uppercase">
                      Secs : {timerSeconds}
                    </span>
                  </div>

                  <div
                    className="mt-3.5 flex items-center justify-center gap-1 text-xs font-bold py-1.5 px-3 rounded-lg max-w-md mx-auto border"
                    style={{
                      backgroundColor: DAILY_CHALLENGE_ACCENT.bg,
                      borderColor: `${DAILY_CHALLENGE_ACCENT.border}40`,
                      color: '#fff',
                    }}
                  >
                    <Flame className="w-4 h-4" style={{ color: DAILY_CHALLENGE_ACCENT.border }} />
                    <span>Votre score final sera calculé par rapport à votre chrono !</span>
                  </div>
                </div>
              </div>
            )}

            {/* Screen 3: gameplay, dark navy with a chapter-tinted nebula glow (or a real photo, once available).
                Hidden while browsing the chapter selection dashboard (no chapter chosen yet) so that
                screen only shows the chapter cards, with no empty status/placeholder boxes below them. */}
            {!(gameMode === 'campaign' && selectedCampaignChapterId === null) && (
              <div
                className={`zone-grid game-nebula ${gameMode === 'daily' ? 'nebula-ruby' : getChapterNebulaClass(displayChapterId)} w-full flex flex-col items-center font-sans`}
                style={
                  displayChapterId && CHAPTER_PHOTOS[displayChapterId]
                    ? {
                        backgroundImage: `linear-gradient(180deg, rgba(11,17,32,0.5) 0%, rgba(11,17,32,0.87) 60%, rgba(11,17,32,0.97) 100%), url(${CHAPTER_PHOTOS[displayChapterId]})`,
                        backgroundSize: 'cover',
                        backgroundPosition: 'center',
                      }
                    : undefined
                }
              >
                {/* Chapter-themed corner illustration: a small constellation plus a centerpiece
                  motif (book / grapes / compass / planet / quill), standing in for a real photo.
                  Skipped once a real chapter photo is set above, since it already carries the mood. */}
                {!(displayChapterId && CHAPTER_PHOTOS[displayChapterId]) &&
                  (() => {
                    const { accentText, Icon } =
                      gameMode === 'daily'
                        ? { accentText: 'text-[#E5484D]', Icon: Flame }
                        : getChapterIllustrationTheme(displayChapterId);
                    return (
                      <div
                        aria-hidden="true"
                        className={`absolute -top-2 -right-2 sm:top-0 sm:right-0 w-56 h-48 sm:w-72 sm:h-60 pointer-events-none select-none overflow-visible ${accentText}`}
                      >
                        <svg
                          viewBox="0 0 260 220"
                          className="absolute inset-0 w-full h-full opacity-25"
                        >
                          <g stroke="currentColor" strokeWidth="1" fill="none">
                            <line x1="40" y1="30" x2="112" y2="66" />
                            <line x1="112" y1="66" x2="92" y2="132" />
                            <line x1="112" y1="66" x2="190" y2="42" />
                            <line x1="92" y1="132" x2="150" y2="172" />
                            <line x1="190" y1="42" x2="230" y2="92" />
                          </g>
                          <g fill="currentColor">
                            <circle cx="40" cy="30" r="2.5" />
                            <circle cx="112" cy="66" r="3" />
                            <circle cx="92" cy="132" r="2" />
                            <circle cx="190" cy="42" r="2.5" />
                            <circle cx="150" cy="172" r="2" />
                            <circle cx="230" cy="92" r="2.5" />
                          </g>
                        </svg>

                        {Icon ? (
                          <Icon
                            className="absolute top-6 right-7 sm:top-8 sm:right-9 w-24 h-24 sm:w-32 sm:h-32 opacity-[0.18]"
                            strokeWidth={1}
                          />
                        ) : (
                          <div className="absolute top-7 right-8 sm:top-9 sm:right-10 w-28 h-28 sm:w-36 sm:h-36">
                            <div
                              className="absolute inset-0 rounded-full opacity-30 blur-[0.5px]"
                              style={{
                                background:
                                  'radial-gradient(circle at 35% 30%, rgba(255,255,255,0.85), currentColor 45%, transparent 75%)',
                              }}
                            />
                            <div
                              className="absolute inset-0 rounded-[100%] border-2 opacity-25"
                              style={{
                                borderColor: 'currentColor',
                                transform: 'rotate(-18deg) scaleY(0.3)',
                              }}
                            />
                          </div>
                        )}
                      </div>
                    );
                  })()}

                {/* Active Level Header Board */}
                {(gameMode !== 'campaign' ||
                  (selectedCampaignChapterId !== null && selectedCampaignLevelId !== null)) &&
                  !(gameEnded && resultStatus === 'won') && (
                    <motion.div
                      id="active-level-board"
                      ref={activeLevelBoardRef}
                      initial={{ opacity: 0, y: -10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="w-full bg-navy-light border border-navy-border rounded-lg p-3 mb-3 flex items-center gap-3 justify-center md:justify-start text-center md:text-left scroll-mt-32 lg:scroll-mt-20"
                    >
                      {gameMode === 'campaign' &&
                        (() => {
                          const headerAccent =
                            CHAPTER_CELL_ACCENTS[puzzle.chapterId] || CHAPTER_CELL_ACCENTS[1];
                          const HeaderChapterIcon =
                            CHAPTER_ICONS[(puzzle.chapterId - 1) % CHAPTER_ICONS.length];
                          return (
                            <span
                              className="flex items-center justify-center p-1.5 rounded-lg shrink-0 border backdrop-blur-sm"
                              style={{
                                backgroundColor: headerAccent.glow,
                                borderColor: `${headerAccent.border}40`,
                              }}
                            >
                              <HeaderChapterIcon
                                className="w-5 h-5"
                                style={{ color: headerAccent.border }}
                                strokeWidth={1.5}
                              />
                            </span>
                          );
                        })()}
                      <div className="flex flex-col items-center md:items-start">
                        <div className="flex items-center gap-1.5 justify-center md:justify-start">
                          <span className="text-[10px] uppercase bg-gold text-navy px-2 py-0.5 rounded-md font-bold tracking-wider">
                            {gameMode === 'campaign'
                              ? `Chapitre ${puzzle.chapterId}`
                              : 'Défi du jour'}
                          </span>
                          {gameMode === 'campaign' && (
                            <span className="text-[10px] text-navy-muted font-bold">
                              Niveau {puzzle.levelId} : {puzzle.title}
                            </span>
                          )}
                        </div>
                        <h2 className="font-editorial font-bold text-xl text-navy-text mt-0.5 leading-tight">
                          {gameMode === 'campaign' ? `Grille de l'Auteur` : `Le Défi du Jour`}
                        </h2>
                      </div>
                    </motion.div>
                  )}

                {/* Notification / Alert Status Message banner */}
                {!(gameEnded && resultStatus === 'won') && (
                  <div className="w-full mt-3 mb-1.5 px-1">
                    <AnimatePresence mode="wait">
                      <motion.div
                        key={statusMessage.text || 'empty'}
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        exit={{ opacity: 0 }}
                        transition={{ duration: 0.25, ease: 'easeOut' }}
                        className={`w-full min-h-[34px] flex items-center justify-center text-center px-4 py-1.5 rounded-lg border ${
                          !statusMessage.text
                            ? 'border-navy-border bg-navy-light'
                            : statusMessage.type === 'error'
                              ? 'animate-shake backdrop-blur-sm'
                              : statusMessage.type === 'success'
                                ? 'border-emerald-400 bg-navy-light'
                                : statusMessage.type === 'warning'
                                  ? 'border-accent animate-shake bg-navy-light'
                                  : 'border-indigo bg-navy-light'
                        }`}
                        style={
                          statusMessage.type === 'error'
                            ? {
                                backgroundColor: ERROR_GLOW_ACCENT.bg,
                                borderColor: ERROR_GLOW_ACCENT.border,
                                boxShadow: `0 0 16px ${ERROR_GLOW_ACCENT.glow}`,
                              }
                            : undefined
                        }
                      >
                        {statusMessage.text ? (
                          <div className="flex items-center justify-center gap-2">
                            <span className="text-sm">
                              {statusMessage.type === 'error' &&
                                (statusMessage.text.includes('trop') ||
                                statusMessage.text.includes('moitié')
                                  ? '⚡'
                                  : '❌')}
                              {statusMessage.type === 'success' && '✅'}
                              {statusMessage.type === 'warning' && '⚠️'}
                              {statusMessage.type === 'info' && '💡'}
                            </span>
                            <p
                              className={`text-xs sm:text-sm font-bold tracking-wide ${
                                statusMessage.type === 'error'
                                  ? 'text-rose-100'
                                  : statusMessage.type === 'success'
                                    ? 'text-emerald-400'
                                    : statusMessage.type === 'warning'
                                      ? 'text-accent'
                                      : 'text-navy-text'
                              }`}
                            >
                              {statusMessage.text}
                            </p>
                          </div>
                        ) : (
                          <p className="text-xs font-semibold text-navy-muted tracking-wide">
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
                    {/* Solved categories displaying fully solved blocks. No bottom margin when
                        there's nothing solved yet — otherwise this leaves a phantom gap between
                        the status banner and the grid on a fresh puzzle. */}
                    {!(gameEnded && resultStatus === 'won') && (
                      <div
                        className={`w-full flex flex-col gap-3 font-ui ${solvedCats.length > 0 ? 'mb-3' : ''}`}
                      >
                        <AnimatePresence mode="popLayout">
                          {solvedCats.map((catIdx) => {
                            const cat = puzzle.cats[catIdx];
                            const glow = getDifficultyGlowStyles(cat.difficulty);
                            return (
                              <motion.div
                                key={cat.name}
                                initial={{ opacity: 0, scale: 0.94, y: -6 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                exit={{ opacity: 0, scale: 0.9 }}
                                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                                style={glow.cardStyle}
                                className="w-full rounded-lg p-4 flex flex-col items-center justify-center text-center select-none text-noir-text backdrop-blur-sm transition-all duration-200 ease-out"
                              >
                                <span
                                  className="text-[10px] uppercase font-ui tracking-widest font-bold mb-0.5"
                                  style={glow.labelStyle}
                                >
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
                        className={`w-full bg-navy-light border rounded-lg p-6 mb-4 text-center transition-all ${isChallengeShaking ? 'animate-shake border-rose-500 bg-rose-500/5' : 'border-navy-border'}`}
                      >
                        <h3 className="text-sm font-bold uppercase tracking-widest text-gold mb-3">
                          Défi Final !
                        </h3>
                        <p className="text-navy-text text-xs sm:text-sm md:text-base font-bold leading-relaxed max-w-sm mx-auto mb-6">
                          Vous avez trouvé les 3 premiers groupes ! Quel est le point commun de ces
                          4 derniers mots ?
                        </p>

                        {/* Grid showing the 4 remaining words */}
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 max-w-xl mx-auto mb-6">
                          {getActiveWordItems().map((item) => (
                            <div
                              key={item.id}
                              className="bg-navy border border-navy-border rounded-lg p-4 text-xs sm:text-sm font-bold tracking-wide text-navy-text flex items-center justify-center text-center select-none h-14"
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
                            className={`w-full px-5 py-3 rounded-lg border focus:outline-none focus:ring-2 focus:ring-gold/40 text-navy-text text-center font-semibold text-sm sm:text-base transition-all bg-navy ${isChallengeShaking ? 'border-rose-500 ring-2 ring-rose-500/20' : 'border-navy-border'}`}
                            autoFocus
                          />
                          <button
                            type="submit"
                            disabled={!challengeValue.trim()}
                            className={`py-2.5 px-8 rounded-lg text-xs sm:text-sm font-bold transition-all border ${
                              challengeValue.trim()
                                ? 'bg-gold text-navy border-transparent cursor-pointer hover:opacity-90'
                                : 'bg-transparent text-navy-muted border-navy-border cursor-not-allowed'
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
                          <div className="relative w-full border border-navy-border rounded-lg p-3">
                            <div className="w-full grid grid-cols-4 gap-3">
                              {getActiveWordItems().map((item) => {
                                const isSelected = selectedWords.includes(item.word);
                                const isShaking = shakingCells.includes(item.word);
                                const cellTheme = getCellThemeStyles(
                                  isSelected,
                                  isShaking,
                                  gameplayAccent,
                                );

                                return (
                                  <button
                                    key={item.id}
                                    id={`cell-${item.word}`}
                                    onClick={() => handleWordClick(item.word)}
                                    style={cellTheme.style}
                                    className={`cell-interactive w-full aspect-square md:h-[88px] md:aspect-auto rounded-2xl p-2 flex items-center justify-center text-center font-sans text-xs sm:text-sm font-semibold tracking-wide cursor-pointer focus:outline-none select-none border transition-all duration-150 ${cellTheme.className}`}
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
                                className="absolute inset-0 bg-navy/95 backdrop-blur-[2.5px] rounded-lg flex flex-col items-center justify-center p-4 text-center z-20 border border-rose-500/30"
                              >
                                <div className="bg-rose-500/10 text-rose-400 p-2.5 rounded-full mb-2 border border-rose-500/30">
                                  <X className="w-7 h-7" />
                                </div>
                                <h4 className="font-editorial font-bold text-lg sm:text-xl text-navy-text leading-tight">
                                  Niveau Échoué ! 😭
                                </h4>
                                <p className="text-navy-muted text-[10.5px] sm:text-xs mt-2 max-w-sm px-2 leading-relaxed font-semibold">
                                  Vous avez épuisé vos 4 vies sur cette grille complexe de l'auteur.
                                  Les catégories non trouvées restent masquées pour éviter de vous
                                  spoiler ! 🤫
                                </p>

                                <div className="flex flex-wrap gap-2 mt-4 justify-center">
                                  {gameMode === 'campaign' && (
                                    <button
                                      onClick={handleRetryLevel}
                                      className="py-2 px-4 bg-accent hover:opacity-90 text-navy font-bold rounded-lg text-xs flex items-center gap-1.5 active:scale-95 transition-all cursor-pointer"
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
                                      className="py-2 px-4 bg-navy-light hover:bg-navy-border text-navy-text border border-navy-border font-bold rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                                    >
                                      Retour aux Chapitres
                                    </button>
                                  ) : (
                                    <div className="flex items-center gap-2">
                                      <button
                                        onClick={handleNativeShareResult}
                                        className="py-2 px-4 bg-navy-light hover:bg-navy-border text-navy-text border border-navy-border font-bold rounded-lg text-xs flex items-center gap-1.5 transition-colors cursor-pointer"
                                      >
                                        <Share2 className="w-3.5 h-3.5" />
                                        Partager mes résultats
                                      </button>
                                      <button
                                        onClick={handleDownloadResultImage}
                                        title="Télécharger l'image"
                                        aria-label="Télécharger l'image"
                                        className="p-2 bg-navy-light hover:bg-navy-border text-navy-text border border-navy-border font-bold rounded-lg transition-colors cursor-pointer"
                                      >
                                        <Download className="w-3.5 h-3.5" />
                                      </button>
                                    </div>
                                  )}
                                </div>
                              </motion.div>
                            )}

                            {/* Overlay start & countdown for the Daily Challenge */}
                            {gameMode === 'daily' && !dailyStarted && !gameEnded && (
                              <motion.div
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                className="absolute inset-0 bg-navy-light rounded-lg flex flex-col items-center justify-center p-6 text-center z-20 border border-navy-border"
                              >
                                {dailyCountdown === null ? (
                                  <>
                                    <div
                                      className="p-3.5 rounded-full mb-3 border"
                                      style={{
                                        backgroundColor: DAILY_CHALLENGE_ACCENT.bg,
                                        borderColor: `${DAILY_CHALLENGE_ACCENT.border}4D`,
                                        color: DAILY_CHALLENGE_ACCENT.border,
                                      }}
                                    >
                                      <Clock className="w-8 h-8 animate-pulse" />
                                    </div>
                                    <h4 className="font-editorial font-bold text-xl sm:text-2xl text-navy-text leading-tight">
                                      Le Défi du Jour ⏱️
                                    </h4>
                                    <p className="text-navy-muted text-xs sm:text-sm mt-2 max-w-sm px-4 leading-relaxed font-semibold">
                                      Trouvez les connexions thématiques cachées dans la grille le
                                      plus vite possible. Dès que vous lancez, le compteur démarre !
                                    </p>

                                    <button
                                      onClick={() => {
                                        handleUserGestureAudioTrigger();
                                        playSfx(300, 'sine', 0.1, 0.1);
                                        setDailyCountdown(3);
                                      }}
                                      className="mt-6 py-3 px-8 hover:opacity-90 text-white hover:scale-105 active:scale-95 font-bold rounded-lg text-sm flex items-center gap-2 transition-all cursor-pointer"
                                      style={{ backgroundColor: DAILY_CHALLENGE_ACCENT.border }}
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
                                      className="text-8xl font-editorial font-bold text-navy-text tracking-tighter"
                                    >
                                      {dailyCountdown === 0 ? 'GO !' : dailyCountdown}
                                    </motion.span>
                                    <p className="text-[10px] uppercase tracking-widest text-navy-muted font-bold mt-6">
                                      Le chrono va démarrer...
                                    </p>
                                  </div>
                                )}
                              </motion.div>
                            )}
                          </div>
                        )}

                        {/* Selected category elements definition preview. Always rendered (just
                            hidden when empty) so this line's height never appears/disappears as
                            words get selected - otherwise the zone-grid's height would shift and
                            the cover-sized background photo behind it would visibly reposition. */}
                        <div
                          className={`w-full mt-4 bg-navy-light border border-navy-border p-2.5 rounded-lg text-center text-xs text-navy-muted ${
                            selectedWords.length === 0 ? 'invisible' : ''
                          }`}
                        >
                          Sélection :{' '}
                          <span className="font-bold text-navy-text">
                            {selectedWords.join(', ')}
                          </span>{' '}
                          ({selectedWords.length}/4)
                        </div>
                      </>
                    )}

                    {/* Lives & Attempts markers board */}
                    {!gameEnded && (
                      <div className="flex flex-col items-center mt-6 w-full bg-navy-light p-3 rounded-lg border border-navy-border">
                        <div className="flex items-center gap-3">
                          <span className="text-xs font-bold text-navy-muted uppercase tracking-wider">
                            Chances restantes :
                          </span>
                          <div className="flex gap-2">
                            {[1, 2, 3, 4].map((pt) => {
                              const active = pt <= lives;
                              const justLost = pt === lostLifePoint;
                              return (
                                <span
                                  key={pt}
                                  className="w-3 h-3 rounded-full transition-all duration-300 ease-out"
                                  style={{
                                    backgroundColor: justLost
                                      ? ERROR_GLOW_ACCENT.border
                                      : active
                                        ? 'var(--color-gold)'
                                        : 'var(--color-navy-border)',
                                    boxShadow: justLost
                                      ? `0 0 8px ${ERROR_GLOW_ACCENT.glow}`
                                      : active
                                        ? '0 0 6px rgba(201, 154, 60, 0.45)'
                                        : 'none',
                                    transform: active || justLost ? 'scale(1.05)' : 'scale(0.9)',
                                  }}
                                />
                              );
                            })}
                          </div>
                        </div>
                      </div>
                    )}

                    {/* 4. Result/History actions buttons block */}
                    {gameEnded && resultStatus === 'won' && (
                      <>
                        <motion.div
                          id="victory-board"
                          ref={victoryBoardRef}
                          initial={{ opacity: 0, y: 12 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="w-full bg-navy-light/50 backdrop-blur-sm border border-white/10 rounded-lg p-6 mt-6 text-center flex flex-col items-center scroll-mt-32 lg:scroll-mt-20 font-ui"
                        >
                          <span
                            className="text-[10px] font-ui uppercase px-2.5 py-0.5 rounded-md font-bold mb-3 inline-block tracking-wider border"
                            style={{
                              backgroundColor: DIFFICULTY_GLOW_ACCENTS.medium.bg,
                              borderColor: DIFFICULTY_GLOW_ACCENTS.medium.border,
                              color: DIFFICULTY_GLOW_ACCENTS.medium.border,
                              boxShadow: `0 0 12px ${DIFFICULTY_GLOW_ACCENTS.medium.glow}`,
                            }}
                          >
                            Grille Résolue
                          </span>
                          <h3 className="font-display font-bold text-3xl text-noir-text">
                            Bravo !
                          </h3>
                          <p className="text-noir-muted text-xs mt-1.5 max-w-sm font-semibold">
                            Vous avez trouvé toutes les connexions linguistiques en {guesses.length}{' '}
                            tentative(s) !
                          </p>

                          {/* 4 colored squares recapping the categories */}
                          <div className="grid grid-cols-4 gap-2 w-full max-w-sm mt-5">
                            {puzzle.cats.map((cat, cIdx) => {
                              const glow = getDifficultyGlowStyles(cat.difficulty);
                              return (
                                <div
                                  key={cIdx}
                                  style={glow.cardStyle}
                                  className="aspect-square rounded-md flex items-center justify-center p-1 text-center text-noir-text backdrop-blur-sm transition-all duration-200 ease-out"
                                >
                                  <span className="text-[8px] font-bold uppercase leading-tight line-clamp-3">
                                    {cat.name}
                                  </span>
                                </div>
                              );
                            })}
                          </div>

                          {/* Stats side by side: erreurs + temps (défi du jour) / tentatives (campagne)
                              + score (défi du jour uniquement), tinted with the daily ruby accent. */}
                          <div className="flex gap-3 mt-5 w-full max-w-sm">
                            <div className="flex-1 bg-white/5 border border-white/10 backdrop-blur-sm rounded-lg py-3">
                              <div className="text-xl font-display font-bold text-noir-text">
                                {4 - lives}
                              </div>
                              <div className="text-[9px] font-ui uppercase text-noir-muted tracking-widest font-bold mt-0.5">
                                Erreurs
                              </div>
                            </div>
                            <div className="flex-1 bg-white/5 border border-white/10 backdrop-blur-sm rounded-lg py-3">
                              <div className="text-xl font-display font-bold text-noir-text">
                                {gameMode === 'daily' ? formatTime(timerSeconds) : guesses.length}
                              </div>
                              <div className="text-[9px] font-ui uppercase text-noir-muted tracking-widest font-bold mt-0.5">
                                {gameMode === 'daily' ? 'Temps' : 'Tentatives'}
                              </div>
                            </div>
                            {gameMode === 'daily' && dailyRunResult && (
                              <div
                                className="flex-1 backdrop-blur-sm border-2 rounded-lg py-3 relative"
                                style={{
                                  backgroundColor: DAILY_CHALLENGE_ACCENT.bg,
                                  borderColor: DAILY_CHALLENGE_ACCENT.border,
                                  boxShadow: `0 0 16px ${DAILY_CHALLENGE_ACCENT.glow}`,
                                }}
                              >
                                <div
                                  className="text-xl font-display font-bold"
                                  style={{ color: DAILY_CHALLENGE_ACCENT.border }}
                                >
                                  {Math.round(dailyRunResult.score)}
                                </div>
                                <div className="text-[9px] font-ui uppercase text-noir-muted tracking-widest font-bold mt-0.5 flex items-center justify-center gap-1">
                                  Score
                                  {dailyRunResult.flawless && (
                                    <Sparkles
                                      className="w-2.5 h-2.5"
                                      style={{ color: DAILY_CHALLENGE_ACCENT.border }}
                                    />
                                  )}
                                </div>
                              </div>
                            )}
                          </div>

                          {gameMode === 'campaign' && (
                            <motion.div
                              animate={{ y: [0, -4, 0] }}
                              transition={{
                                duration: 2,
                                repeat: Infinity,
                                ease: 'easeInOut',
                              }}
                              className="mt-5 bg-white/5 border border-white/10 backdrop-blur-sm rounded-lg p-4 w-full max-w-sm flex flex-col items-center"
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
                                        ? 'text-noir-orange fill-noir-orange drop-shadow-[0_0_6px_rgba(255,92,57,0.55)]'
                                        : 'text-noir-border fill-noir-border'
                                    }`}
                                  />
                                ))}
                              </div>
                              <span className="text-[10px] text-noir-muted font-ui mt-2 font-medium">
                                ({lives} {lives === 1 ? 'vie restante' : 'vies restantes'} ={' '}
                                {lives === 4 ? '3 étoiles' : lives >= 2 ? '2 étoiles' : '1 étoile'})
                              </span>
                              <p className="text-[9.5px] text-noir-orange bg-noir-orange/10 border border-noir-orange/30 rounded-md px-2 py-1 mt-2.5 max-w-xs text-center font-bold mb-3.5">
                                ⚠️ Note : Les étoiles de ce chapitre seront validées à la réussite
                                complète du chapitre entier.
                              </p>
                              <div className="flex items-center gap-2">
                                <button
                                  onClick={handleNativeShareResult}
                                  className="py-2 px-5 bg-navy-light/60 hover:bg-navy-light/80 backdrop-blur-sm border border-white/10 hover:border-white/20 text-navy-text font-bold rounded-lg text-xs sm:text-sm flex items-center gap-1.5 transition-all cursor-pointer"
                                >
                                  <Share2 className="w-3.5 h-3.5" />
                                  Partager mes résultats
                                </button>
                                <button
                                  onClick={handleDownloadResultImage}
                                  title="Télécharger l'image"
                                  aria-label="Télécharger l'image"
                                  className="p-2.5 bg-navy-light/60 hover:bg-navy-light/80 backdrop-blur-sm border border-white/10 hover:border-white/20 text-navy-text font-bold rounded-lg transition-all cursor-pointer"
                                >
                                  <Download className="w-3.5 h-3.5" />
                                </button>
                              </div>
                            </motion.div>
                          )}

                          {/* Share & Next navigation */}
                          <div className="flex flex-wrap gap-3 mt-6 justify-center w-full">
                            {gameMode === 'campaign' && (
                              <button
                                onClick={handleRetryLevel}
                                className="py-2.5 px-5 bg-navy-light/60 hover:bg-navy-light/80 backdrop-blur-sm border border-white/10 hover:border-white/20 text-navy-text font-bold rounded-lg text-xs sm:text-sm flex items-center gap-1.5 transition-all cursor-pointer"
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
                                className="py-2.5 px-5 bg-navy-light/60 hover:bg-navy-light/80 backdrop-blur-sm border border-white/10 hover:border-white/20 text-navy-text font-bold rounded-lg text-xs sm:text-sm flex items-center gap-1.5 transition-all cursor-pointer"
                              >
                                Retour aux Chapitres
                              </button>
                            ) : (
                              <>
                                <button
                                  onClick={handleNativeShareResult}
                                  className="py-2.5 px-5 bg-navy-light/60 hover:bg-navy-light/80 backdrop-blur-sm border border-white/10 hover:border-white/20 text-navy-text font-bold rounded-lg text-xs sm:text-sm flex items-center gap-1.5 transition-all cursor-pointer"
                                >
                                  <Share2 className="w-4 h-4" />
                                  Partager mes résultats
                                </button>
                                <button
                                  onClick={handleDownloadResultImage}
                                  title="Télécharger l'image"
                                  aria-label="Télécharger l'image"
                                  className="py-2.5 px-3 bg-navy-light/60 hover:bg-navy-light/80 backdrop-blur-sm border border-white/10 hover:border-white/20 text-navy-text font-bold rounded-lg text-xs sm:text-sm flex items-center gap-1.5 transition-all cursor-pointer"
                                >
                                  <Download className="w-4 h-4" />
                                </button>
                              </>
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
                                    scrollToGameBoard();
                                  } else {
                                    // Last level achieved!
                                    setSelectedCampaignChapterId(null);
                                    localStorage.removeItem('connexions_selected_chapter');
                                    setSelectedCampaignLevelId(null);
                                    localStorage.removeItem('connexions_selected_level');
                                  }
                                }}
                                style={{
                                  backgroundColor: DIFFICULTY_GLOW_ACCENTS.medium.bg,
                                  borderWidth: '2px',
                                  borderColor: DIFFICULTY_GLOW_ACCENTS.medium.border,
                                  boxShadow: `0 0 20px ${DIFFICULTY_GLOW_ACCENTS.medium.glow}`,
                                }}
                                className="py-2.5 px-6 backdrop-blur-sm text-white font-bold rounded-lg text-xs sm:text-sm flex items-center gap-1 transition-all duration-200 ease-out cursor-pointer active:scale-95 border"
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
                            const glow = getDifficultyGlowStyles(cat.difficulty);
                            return (
                              <motion.div
                                key={cat.name}
                                initial={{ opacity: 0, scale: 0.94, y: 4 }}
                                animate={{ opacity: 1, scale: 1, y: 0 }}
                                style={glow.cardStyle}
                                className="w-full rounded-lg p-4 flex flex-col items-center justify-center text-center select-none text-noir-text backdrop-blur-sm transition-all duration-200 ease-out"
                              >
                                <span
                                  className="text-[10px] uppercase font-ui tracking-widest font-bold mb-0.5"
                                  style={glow.labelStyle}
                                >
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
                      <div className="flex flex-wrap items-center justify-center gap-3 mt-6 w-full">
                        <button
                          onClick={handleShuffle}
                          className="py-2.5 px-5 bg-navy-light hover:bg-navy-border text-navy-text border border-navy-border rounded-lg text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-colors cursor-pointer"
                        >
                          <RefreshCw className="w-3.5 h-3.5" />
                          Mélanger
                        </button>

                        <button
                          onClick={handleClearSelection}
                          disabled={selectedWords.length === 0}
                          className={`py-2.5 px-5 rounded-lg text-xs sm:text-sm font-bold flex items-center gap-1.5 transition-all border bg-navy-light border-navy-border ${
                            selectedWords.length > 0
                              ? 'hover:bg-navy-border text-navy-text cursor-pointer'
                              : 'text-navy-muted cursor-not-allowed'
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
                              ? 'bg-gold text-navy border-transparent cursor-pointer hover:opacity-90'
                              : 'bg-transparent text-navy-muted border-navy-border cursor-not-allowed'
                          }`}
                        >
                          <Check className="w-3.5 h-3.5" />
                          Soumettre
                        </button>
                      </div>
                    )}

                    {/* Lower utility buttons row */}
                    {!gameEnded && solvedCats.length < 3 && (
                      <div className="w-full flex flex-col items-center gap-3 mt-6 border-t border-navy-border pt-4">
                        <button
                          onClick={() => setShowHistory(!showHistory)}
                          className="py-2 px-4 rounded-md text-xs font-bold flex items-center gap-1.5 bg-navy-light text-navy-text border border-navy-border hover:bg-navy-border cursor-pointer transition-colors"
                        >
                          <History className="w-3.5 h-3.5" />
                          {showHistory ? 'Masquer' : `Tentatives (${guesses.length})`}
                        </button>

                        {showHistory && (
                          <motion.div
                            initial={{ opacity: 0, height: 0 }}
                            animate={{ opacity: 1, height: 'auto' }}
                            className="w-full bg-navy-light border border-navy-border rounded-lg p-4 flex flex-col gap-2"
                          >
                            <h4 className="text-xs font-bold text-navy-muted mb-1 flex items-center gap-1.5 uppercase">
                              Historique des coups :
                            </h4>
                            {guesses.length === 0 ? (
                              <p className="text-xs text-navy-muted italic">
                                Aucune tentative sur cette grille.
                              </p>
                            ) : (
                              <div className="flex flex-col gap-1.5 max-h-40 overflow-y-auto">
                                {guesses.map((guess, idx) => (
                                  <div
                                    key={idx}
                                    className="flex justify-between items-center bg-navy border border-navy-border rounded-md p-2 px-3 text-xs"
                                  >
                                    <span className="font-editorial font-bold text-navy-text truncate">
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
                                            className={`w-2.5 h-2.5 rounded-sm ${isRevealed ? s.bg : 'bg-navy-border'}`}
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
                  <div className="w-full text-center py-12 px-6 bg-navy-light border border-navy-border rounded-lg mt-6 select-none">
                    <span className="text-4xl p-3 bg-navy border border-navy-border rounded-lg inline-block">
                      🖋️
                    </span>
                    <h3 className="font-editorial text-lg font-bold text-navy-text mt-4">
                      Niveau en Attente...
                    </h3>
                    <p className="text-xs text-navy-muted mt-2 max-w-sm mx-auto leading-relaxed">
                      Cliquez sur un des <strong className="text-navy-text">niveaux</strong> de ce
                      chapitre ci-dessus pour révéler sa grille de mots et commencer à jouer !
                    </p>
                  </div>
                ) : (
                  /* Chapters Selection placeholder banner when no chapter is chosen */
                  <div className="w-full text-center py-12 px-6 bg-navy-light border border-navy-border rounded-lg mt-6 select-none">
                    <span className="text-4xl p-3 bg-navy border border-navy-border rounded-lg inline-block">
                      📖
                    </span>
                    <h3 className="font-editorial text-lg font-bold text-navy-text mt-4">
                      Votre Plume Attend...
                    </h3>
                    <p className="text-xs text-navy-muted mt-2 max-w-sm mx-auto leading-relaxed">
                      Sélectionnez d'abord un <strong className="text-navy-text">Chapitre</strong>{' '}
                      littéraire ci-dessus pour révéler ses différentes grilles d'expression, puis
                      relevez le défi du premier niveau !
                    </p>
                  </div>
                )}
              </div>
            )}

            {/* Daily mode stats & Leaderboard ranking display — same dark glassmorphism +
                translucent-glow language as the rest of the game, tinted with the Daily
                Challenge's own ruby accent instead of a generic gold/silver/bronze podium. */}
            {gameMode === 'daily' && (
              <div className="w-full mt-6 bg-navy-light/50 backdrop-blur-sm border border-white/10 rounded-2xl p-4">
                <h3 className="font-editorial font-bold text-lg text-navy-text mb-1.5 flex items-center gap-1.5">
                  <Medal className="w-5 h-5" style={{ color: DAILY_CHALLENGE_ACCENT.border }} />
                  Classement du Défi du Jour
                </h3>
                <p className="text-xs text-navy-muted mb-3 font-semibold">
                  Résolvez aujourd'hui pour voir votre pseudo figurer sur la grille officielle.
                </p>

                <div className="flex flex-col gap-2">
                  {dailyLeaderboard.map((player, idx) => {
                    const isPodium = idx < 3;
                    const rowStyle: React.CSSProperties | undefined = player.isUser
                      ? {
                          backgroundColor: DAILY_CHALLENGE_ACCENT.bg,
                          borderColor: DAILY_CHALLENGE_ACCENT.border,
                          boxShadow: `0 0 16px ${DAILY_CHALLENGE_ACCENT.glow}`,
                        }
                      : isPodium
                        ? {
                            backgroundColor: `rgba(229, 72, 77, ${0.14 - idx * 0.03})`,
                            borderColor: `rgba(229, 72, 77, ${0.5 - idx * 0.13})`,
                            boxShadow: `0 0 ${14 - idx * 4}px rgba(229, 72, 77, ${0.22 - idx * 0.06})`,
                          }
                        : undefined;

                    return (
                      <div
                        key={idx}
                        className={`flex items-center justify-between p-2.5 rounded-xl border backdrop-blur-sm transition-all ${
                          player.isUser
                            ? 'border-2'
                            : isPodium
                              ? 'border'
                              : 'border-white/10 bg-white/5'
                        }`}
                        style={rowStyle}
                      >
                        <div className="flex items-center gap-2 min-w-0">
                          <span
                            className="w-6 h-6 rounded-lg text-xs font-mono font-black flex items-center justify-center shrink-0"
                            style={
                              isPodium || player.isUser
                                ? {
                                    backgroundColor: DAILY_CHALLENGE_ACCENT.bg,
                                    color: DAILY_CHALLENGE_ACCENT.border,
                                    border: `1px solid ${DAILY_CHALLENGE_ACCENT.border}`,
                                  }
                                : { backgroundColor: 'rgba(255,255,255,0.08)', color: '#9aa3b8' }
                            }
                          >
                            {idx + 1}
                          </span>
                          <span className="text-xs truncate max-w-24 sm:max-w-40 font-semibold text-navy-text">
                            {player.name}
                          </span>
                          {player.flawless && (
                            <span
                              className="flex items-center gap-0.5 text-[8px] px-1 py-0.5 rounded-sm uppercase tracking-wider font-mono font-bold shrink-0"
                              style={{
                                backgroundColor: DAILY_CHALLENGE_ACCENT.bg,
                                color: DAILY_CHALLENGE_ACCENT.border,
                              }}
                              title="Sans-faute"
                            >
                              <Sparkles className="w-2.5 h-2.5" />
                              <span className="hidden sm:inline">Sans-faute</span>
                            </span>
                          )}
                        </div>

                        <div className="flex flex-col items-end shrink-0 pl-2">
                          <span
                            className="font-display font-bold text-sm tabular-nums"
                            style={{
                              color:
                                isPodium || player.isUser ? DAILY_CHALLENGE_ACCENT.border : '#f5f1e6',
                            }}
                          >
                            {Math.round(player.score)}
                          </span>
                          <span className="text-[9.5px] font-mono text-navy-muted whitespace-nowrap">
                            {formatTime(Math.round(player.timeMs / 1000))} · {player.errors} err.
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        )}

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
                Petit Robert de Trame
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
