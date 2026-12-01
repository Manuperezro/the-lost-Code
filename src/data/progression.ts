import { AchievementDefinition, RankDefinition } from '../types/game';

export const RANKS: RankDefinition[] = [
  { level: 1, title: 'Code Recruit', minXp: 0 },
  { level: 2, title: 'Syntax Scout', minXp: 500 },
  { level: 3, title: 'Variable Explorer', minXp: 1100 },
  { level: 4, title: 'Logic Knight', minXp: 1800 },
  { level: 5, title: 'Loop Engineer', minXp: 2600 },
  { level: 6, title: 'Python Guardian', minXp: 3400 },
  { level: 7, title: 'Code Master', minXp: 4200 },
];

export const ACHIEVEMENTS: AchievementDefinition[] = [
  {
    id: 'first-bug-fixed',
    title: 'First Bug Fixed',
    description: 'Complete your very first Python mission.',
    icon: 'BugOff',
  },
  {
    id: 'syntax-survivor',
    title: 'Syntax Survivor',
    description: 'Restore Starter Village and earn the Syntax Sword.',
    icon: 'Sword',
  },
  {
    id: 'variable-expert',
    title: 'Variable Expert',
    description: 'Restore Variable Forest and earn the Variable Shield.',
    icon: 'Shield',
  },
  {
    id: 'operator-champion',
    title: 'Operator Champion',
    description: 'Restore Operator Mines and earn the Operator Pickaxe.',
    icon: 'Pickaxe',
  },
  {
    id: 'decision-maker',
    title: 'Decision Maker',
    description: 'Restore Decision Castle and earn the Logic Key.',
    icon: 'KeyRound',
  },
  {
    id: 'loop-master',
    title: 'Loop Master',
    description: 'Restore Loop Laboratory and earn the Loop Engine.',
    icon: 'Cpu',
  },
  {
    id: 'infinite-loop-escape',
    title: 'Infinite Loop Escape',
    description: 'Cool down Infinite Volcano and earn the Reactor Crystal.',
    icon: 'Flame',
  },
  {
    id: 'calculator-creator',
    title: 'Calculator Creator',
    description: 'Restore Merchant Town and earn the Golden Calculator.',
    icon: 'Calculator',
  },
  {
    id: 'python-hero',
    title: 'Python Hero',
    description: 'Defeat The Bug and restore the entire digital kingdom!',
    icon: 'Crown',
  },
];

export function getRankForXp(xp: number): {
  current: RankDefinition;
  next: RankDefinition | null;
  progressPercent: number;
} {
  let current = RANKS[0];
  let next: RankDefinition | null = RANKS[1] ?? null;

  for (let i = 0; i < RANKS.length; i++) {
    if (xp >= RANKS[i].minXp) {
      current = RANKS[i];
      next = RANKS[i + 1] ?? null;
    }
  }

  if (!next) {
    return { current, next: null, progressPercent: 100 };
  }

  const span = next.minXp - current.minXp;
  const gained = xp - current.minXp;
  const progressPercent = Math.max(0, Math.min(100, Math.round((gained / span) * 100)));

  return { current, next, progressPercent };
}
