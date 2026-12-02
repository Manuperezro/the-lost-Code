export type MissionKind =
  | 'code-edit'
  | 'code-order'
  | 'predict-output'
  | 'identify-value'
  | 'robot-code';

export type VisualToolKind =
  | 'none'
  | 'variables'
  | 'data-types'
  | 'ipo'
  | 'conditional'
  | 'for-loop'
  | 'range-stepper'
  | 'while-loop';

export type WorldTheme =
  | 'village'
  | 'forest'
  | 'mines'
  | 'castle'
  | 'lab'
  | 'volcano'
  | 'town'
  | 'boss';

export type JournalTopicId =
  | 'variables'
  | 'strings'
  | 'integers'
  | 'floats'
  | 'booleans'
  | 'print'
  | 'input'
  | 'int-convert'
  | 'float-convert'
  | 'arithmetic'
  | 'comparisons'
  | 'assign-vs-compare'
  | 'conditionals'
  | 'indentation'
  | 'for-loops'
  | 'range'
  | 'while-loops'
  | 'counter-updates'
  | 'break'
  | 'debugging';

export interface WorldDefinition {
  id: number;
  slug: WorldTheme;
  name: string;
  subtitle: string;
  learningObjective: string;
  story: string;
  rewardName: string;
  rewardDescription: string;
  achievementId: string;
  accentColor: string;
  mapPosition: { x: number; y: number };
}

export interface CodeOrderBlock {
  id: string;
  code: string;
}

export interface IdentifyOption {
  id: string;
  label: string;
  code: string;
  valueType: string;
  explanation: string;
}

export interface FollowUpQuestion {
  prompt: string;
  options: {
    id: string;
    label: string;
    isCorrect: boolean;
    feedback: string;
  }[];
}

export interface VisualToolConfig {
  kind: VisualToolKind;
  title: string;
  caption?: string;
  code?: string;
  variables?: { name: string; value: string; typeLabel: string }[];
  ipo?: { input: string; process: string; output: string };
  conditional?: {
    condition: string;
    trueBranch: string;
    falseBranch: string;
    sampleValues?: { label: string; isTrue: boolean }[];
  };
  range?: { start: number; stop: number; step: number };
  whileDemo?: {
    initVar: string;
    initVal: number;
    conditionLabel: string;
    stepLabel: string;
    steps: {
      iteration: number;
      value: number;
      conditionResult: boolean;
      output?: string;
      nextValue?: number;
    }[];
  };
}

export interface ValidationContext {
  code: string;
  orderedIds?: string[];
  predictedOutput?: string;
  selectedOptionId?: string;
  followUpId?: string;
}

export interface ValidationResult {
  passed: boolean;
  feedback: string;
  terminalOutput?: string[];
  robotMoves?: number;
  errorLine?: number;
  diagnosticTag?: string;
}

export interface MissionDefinition {
  id: number;
  worldId: number;
  orderInWorld: number;
  title: string;
  kind: MissionKind;
  topicTag: string;
  learningObjective: string;
  story: string;
  task: string;
  byteIntro: string;
  fragmentName: string;
  xpReward: number;
  noHintBonusXp: number;
  unlocksJournal: JournalTopicId[];
  sceneObject: string;
  sceneBeforeLabel: string;
  sceneAfterLabel: string;
  starterCode?: string;
  lockedLines?: number[]; // 1-based line numbers locked from editing
  sampleInputs?: string[];
  inputLabels?: string[];
  operatorHelpers?: string[];
  orderBlocks?: CodeOrderBlock[];
  predictCode?: string;
  predictPlaceholder?: string;
  predictMultiline?: boolean;
  identifyOptions?: IdentifyOption[];
  robotTargetSpaces?: number;
  robotNote?: string;
  followUp?: FollowUpQuestion;
  hints: [string, string, string];
  workedSolution: string;
  whyItWorks: string;
  visualTool?: VisualToolConfig;
  validate: (ctx: ValidationContext) => ValidationResult;
}

export interface JournalEntry {
  id: JournalTopicId;
  title: string;
  category: string;
  definition: string;
  example: string;
  commonMistake: string;
  tip: string;
}

export interface AchievementDefinition {
  id: string;
  title: string;
  description: string;
  icon: string;
}

export interface RankDefinition {
  level: number;
  title: string;
  minXp: number;
}

export interface MissionProgressRecord {
  completed: boolean;
  attempts: number;
  hintsUsed: number;
  xpEarned: number;
  savedCode?: string;
  completedAt?: string;
}

export interface GameProgressState {
  playerNickname?: string;
  missions: Record<number, MissionProgressRecord>;
  unlockedAchievements: string[];
  muted: boolean;
  reducedMotion: boolean;
  teacherUnlockAll: boolean;
  teacherDemoBanner: boolean;
  lastPlayedWorldId: number;
  lastPlayedMissionId: number;
}
