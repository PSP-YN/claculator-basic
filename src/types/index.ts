export interface Calculation {
  id: string;
  expression: string;
  result: string;
  timestamp: number;
  bookmarked?: boolean;
  tags?: string[];
}

export interface GameStats {
  level: number;
  xp: number;
  xpToNextLevel: number;
  streak: number;
  totalSolved: number;
  accuracy: number;
  achievements: Achievement[];
  unlockedThemes: string[];
}

export interface Achievement {
  id: string;
  name: string;
  description: string;
  icon: string;
  unlockedAt?: number;
  progress: number;
  maxProgress: number;
}

export interface MathProblem {
  id: string;
  type: 'arithmetic' | 'algebra' | 'geometry' | 'logic' | 'boss';
  difficulty: 1 | 2 | 3 | 4 | 5;
  question: string;
  answer: number | string;
  hint?: string;
  timeLimit?: number;
  xpReward: number;
}

export interface UnitCategory {
  id: string;
  name: string;
  icon: string;
  units: Unit[];
}

export interface Unit {
  id: string;
  name: string;
  symbol: string;
  toBase: number;
  fromBase: number;
}

export interface CurrencyRate {
  code: string;
  name: string;
  rate: number;
  symbol: string;
}

export interface ThemeSettings {
  theme: 'light' | 'dark' | 'system';
  currentTheme: 'default' | 'blue' | 'purple' | 'green' | 'orange' | 'pink';
  accentColor: string;
}

export interface AppSettings {
  soundEnabled: boolean;
  hapticsEnabled: boolean;
  calculatorMode: 'basic' | 'scientific';
  angleUnit: 'degrees' | 'radians';
  decimalPlaces: number;
  historyLimit: number;
}

export interface Matrix {
  rows: number;
  cols: number;
  data: number[][];
}

export interface ComplexNumber {
  real: number;
  imaginary: number;
}
