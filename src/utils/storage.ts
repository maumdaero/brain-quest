import { Problem, UserStats } from '../types';

const STATS_KEY = 'brain_quest_user_stats_v1';
const CUSTOM_PROBLEMS_KEY = 'brain_quest_custom_problems_v1';

export const DEFAULT_STATS: UserStats = {
  xp: 0,
  stars: 0,
  currentStreak: 0,
  bestStreak: 0,
  progressByProblem: {},
  history: [],
};

export function loadUserStats(): UserStats {
  try {
    const raw = localStorage.getItem(STATS_KEY);
    if (!raw) return DEFAULT_STATS;
    const parsed = JSON.parse(raw) as Partial<UserStats>;
    return {
      xp: typeof parsed.xp === 'number' ? parsed.xp : 0,
      stars: typeof parsed.stars === 'number' ? parsed.stars : 0,
      currentStreak: typeof parsed.currentStreak === 'number' ? parsed.currentStreak : 0,
      bestStreak: typeof parsed.bestStreak === 'number' ? parsed.bestStreak : 0,
      progressByProblem: parsed.progressByProblem ?? {},
      history: Array.isArray(parsed.history) ? parsed.history : [],
    };
  } catch {
    return DEFAULT_STATS;
  }
}

export function saveUserStats(stats: UserStats): void {
  try {
    localStorage.setItem(STATS_KEY, JSON.stringify(stats));
  } catch {
    // ignore storage quota errors
  }
}

export function loadCustomProblems(): Problem[] {
  try {
    const raw = localStorage.getItem(CUSTOM_PROBLEMS_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function saveCustomProblems(problems: Problem[]): void {
  try {
    localStorage.setItem(CUSTOM_PROBLEMS_KEY, JSON.stringify(problems));
  } catch {
    // ignore storage quota errors
  }
}

export function normalizeAnswer(input: string): string {
  return input
    .trim()
    .toLowerCase()
    .replace(/\s+/g, '');
}

export function checkProblemAnswer(problem: Problem, userInput: string): boolean {
  const normalizedUser = normalizeAnswer(userInput);
  if (!normalizedUser) return false;

  if (problem.format === 'choice') {
    return normalizeAnswer(problem.answer) === normalizedUser;
  }

  const candidates = [problem.answer, ...(problem.acceptedAnswers ?? [])].map(normalizeAnswer);
  return candidates.includes(normalizedUser);
}

export interface LevelInfo {
  level: number;
  title: string;
  currentLevelXp: number;
  nextLevelXp: number;
  progressPercent: number;
}

const LEVEL_TITLES = [
  '새싹 탐험가',
  '호기심 추리꾼',
  '반짝 퍼즐러',
  '논리 마법사',
  '사고력 박사',
  '전설의 브레인',
];

export function getLevelInfo(totalXp: number): LevelInfo {
  const xpPerLevel = 150;
  const level = Math.floor(totalXp / xpPerLevel) + 1;
  const currentLevelXp = totalXp % xpPerLevel;
  const titleIndex = Math.min(level - 1, LEVEL_TITLES.length - 1);
  return {
    level,
    title: LEVEL_TITLES[titleIndex],
    currentLevelXp,
    nextLevelXp: xpPerLevel,
    progressPercent: Math.round((currentLevelXp / xpPerLevel) * 100),
  };
}
