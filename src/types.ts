export interface Category {
  name: string;
  words: string[];
  color: string;      // background color (vibrant color hex)
  text: string;       // deep text color (dark hex)
  border: string;     // border color
  difficulty: 'easy' | 'medium' | 'hard' | 'tricky';
}

export interface Puzzle {
  id: number;
  chapterId: number;  // 1 to 5
  levelId: number;    // 1 to 5 within chapter
  title: string;
  cats: Category[];
  definitions: Record<string, string>; // word -> short 5-10 word definition
}

export interface WordItem {
  id: string; // unique ID to avoid duplicates
  word: string;
  catIndex: number;
}

export interface GameHistoryState {
  solvedCats: number[]; // indices of completed categories
  lives: number;
  guesses: string[][]; // array of guesses, each containing 4 words
  selectedWords: string[]; // currently selected words
  isFinished: boolean;
  shuffledWords: { id: string; word: string; catIndex: number }[]; // persisted state of the shuffle
  elapsedTime?: number; // for tracking completion time
  startedAt?: number | null; // start timestamp of the daily challenge
}
