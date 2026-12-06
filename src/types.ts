export type CategoryId = 'number' | 'logic' | 'spatial' | 'creative';

export type Difficulty = 'easy' | 'medium' | 'hard';

export type QuestionFormat = 'choice' | 'short';

export type DiagramType =
  | 'sequence-steps'
  | 'number-pyramid'
  | 'balance-scale'
  | 'grid-2x2'
  | 'dice-net'
  | 'grid-3x3'
  | 'painted-cube'
  | 'stair-perimeter';

export interface Problem {
  id: string;
  title: string;
  category: CategoryId;
  difficulty: Difficulty;
  format: QuestionFormat;
  timeLimitSec: number;
  prompt: string;
  choices?: string[];
  /** For choice: exact choice string. For short: primary canonical answer string. */
  answer: string;
  /** Additional accepted strings for short-answer questions */
  acceptedAnswers?: string[];
  /** Placeholder text for short-answer input */
  inputUnit?: string;
  hints: string[];
  explanationSteps: string[];
  keyStrategy: string;
  diagram?: DiagramType;
  isCustom?: boolean;
  createdAt?: number;
}

export interface AttemptRecord {
  id: string;
  problemId: string;
  problemTitle: string;
  category: CategoryId;
  difficulty: Difficulty;
  isCorrect: boolean;
  userAnswer: string;
  hintsUsed: number;
  timeSpentSec: number;
  timedOut: boolean;
  xpEarned: number;
  timestamp: number;
}

export interface ProblemProgress {
  status: 'solved' | 'wrong';
  attempts: number;
  bestTimeSec?: number;
  lastUserAnswer?: string;
  lastAttemptAt: number;
  solvedWithoutHints?: boolean;
}

export interface UserStats {
  xp: number;
  stars: number;
  currentStreak: number;
  bestStreak: number;
  progressByProblem: Record<string, ProblemProgress>;
  history: AttemptRecord[];
}

export type AppTab = 'explore' | 'wrong' | 'stats' | 'studio';

export interface CategoryMeta {
  id: CategoryId;
  label: string;
  shortLabel: string;
  description: string;
  color: string;
  bgSoft: string;
  borderColor: string;
  emoji: string;
}

export interface DifficultyMeta {
  id: Difficulty;
  label: string;
  gradeHint: string;
  stars: number;
  baseXp: number;
  color: string;
  bgSoft: string;
}
