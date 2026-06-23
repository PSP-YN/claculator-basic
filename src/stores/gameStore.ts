import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { GameStats, MathProblem, Achievement } from '../types';
import { generateId } from '../lib/utils';

const XP_BASE = 100;
const XP_MULTIPLIER = 1.5;

const ACHIEVEMENTS: Achievement[] = [
  { id: 'first_solve', name: 'First Steps', description: 'Solve your first problem', icon: '🎯', progress: 0, maxProgress: 1 },
  { id: 'speed_demon', name: 'Speed Demon', description: 'Solve 10 problems in under 5 seconds each', icon: '⚡', progress: 0, maxProgress: 10 },
  { id: 'accuracy_master', name: 'Accuracy Master', description: 'Achieve 95% accuracy', icon: '🎯', progress: 0, maxProgress: 95 },
  { id: 'streak_king', name: 'Streak King', description: 'Maintain a 50-problem streak', icon: '🔥', progress: 0, maxProgress: 50 },
  { id: 'level_10', name: 'Rising Star', description: 'Reach level 10', icon: '⭐', progress: 0, maxProgress: 10 },
  { id: 'level_50', name: 'Math Wizard', description: 'Reach level 50', icon: '🧙', progress: 0, maxProgress: 50 },
  { id: 'night_owl', name: 'Night Owl', description: 'Solve 20 problems after midnight', icon: '🦉', progress: 0, maxProgress: 20 },
  { id: 'daily_streak', name: 'Dedicated', description: 'Play for 7 days in a row', icon: '📅', progress: 0, maxProgress: 7 },
];

interface GameState extends GameStats {
  currentProblem: MathProblem | null;
  gameMode: 'speed' | 'puzzle' | 'boss' | 'daily';
  timeLeft: number;
  isPlaying: boolean;
  score: number;
  sessionStartTime: number;
  
  startGame: (mode: 'speed' | 'puzzle' | 'boss' | 'daily') => void;
  generateProblem: () => void;
  submitAnswer: (answer: number | string) => boolean;
  endGame: () => void;
  resetStats: () => void;
  unlockAchievement: (id: string) => void;
  checkAchievements: () => void;
  addXP: (amount: number) => void;
  getLevelProgress: () => number;
}

function generateRandomProblem(difficulty: number, mode: string): MathProblem {
  const types: MathProblem['type'][] = mode === 'boss' 
    ? ['boss'] 
    : mode === 'puzzle' 
      ? ['logic', 'algebra'] 
      : ['arithmetic', 'algebra', 'geometry'];
  
  const type = types[Math.floor(Math.random() * types.length)];
  let question: string;
  let answer: number;
  let hint: string;

  switch (type) {
    case 'arithmetic':
      const ops = ['+', '-', '×', '÷'];
      const op = ops[Math.floor(Math.random() * ops.length)];
      let a = Math.floor(Math.random() * Math.pow(10, difficulty)) + 1;
      let b = Math.floor(Math.random() * Math.pow(10, difficulty)) + 1;
      
      if (op === '÷') {
        a = a * b; // Ensure clean division
      }
      
      question = `${a} ${op} ${b}`;
      
      switch (op) {
        case '+': answer = a + b; break;
        case '-': answer = a - b; break;
        case '×': answer = a * b; break;
        case '÷': answer = a / b; break;
        default: answer = 0;
      }
      
      hint = `Calculate ${a} ${op} ${b}`;
      break;

    case 'algebra':
      const x = Math.floor(Math.random() * 20) + 1;
      const coeff = Math.floor(Math.random() * 5) + 1;
      const constant = Math.floor(Math.random() * 50) + 1;
      const result = coeff * x + constant;
      
      question = `${coeff}x + ${constant} = ${result}`;
      answer = x;
      hint = `Subtract ${constant}, then divide by ${coeff}`;
      break;

    case 'geometry':
      const shape = ['square', 'circle', 'triangle'][Math.floor(Math.random() * 3)];
      
      switch (shape) {
        case 'square':
          const side = Math.floor(Math.random() * 10) + 1;
          question = `Area of square with side ${side}`;
          answer = side * side;
          hint = `Area = side × side`;
          break;
        case 'circle':
          const radius = Math.floor(Math.random() * 10) + 1;
          question = `Area of circle with radius ${radius} (πr²)`;
          answer = Math.round(Math.PI * radius * radius * 100) / 100;
          hint = `Use π ≈ 3.14`;
          break;
        case 'triangle':
          const base = Math.floor(Math.random() * 10) + 1;
          const height = Math.floor(Math.random() * 10) + 1;
          question = `Area of triangle with base ${base} and height ${height}`;
          answer = (base * height) / 2;
          hint = `Area = ½ × base × height`;
          break;
        default:
          question = '';
          answer = 0;
          hint = '';
      }
      break;

    case 'logic':
      const patterns = [
        { seq: [2, 4, 8, 16], next: 32, hint: 'Each number doubles' },
        { seq: [1, 1, 2, 3, 5], next: 8, hint: 'Fibonacci sequence' },
        { seq: [3, 6, 9, 12], next: 15, hint: 'Add 3 each time' },
        { seq: [1, 4, 9, 16], next: 25, hint: 'Perfect squares' },
      ];
      const pattern = patterns[Math.floor(Math.random() * patterns.length)];
      question = `Next number: ${pattern.seq.join(', ')}, ?`;
      answer = pattern.next;
      hint = pattern.hint;
      break;

    case 'boss':
      // Multi-step complex problem
      const step1 = Math.floor(Math.random() * 20) + 10;
      const step2 = Math.floor(Math.random() * 10) + 2;
      const step3 = Math.floor(Math.random() * 5) + 2;
      question = `Calculate: ((${step1} × ${step2}) + ${step3 * 10}) ÷ ${step3} - ${step2}`;
      answer = ((step1 * step2 + step3 * 10) / step3) - step2;
      hint = 'Work step by step: Multiply, then add, divide, then subtract';
      break;

    default:
      question = '';
      answer = 0;
      hint = '';
  }

  return {
    id: generateId(),
    type,
    difficulty: difficulty as 1 | 2 | 3 | 4 | 5,
    question,
    answer,
    hint,
    timeLimit: mode === 'speed' ? 30 : mode === 'boss' ? 120 : 60,
    xpReward: difficulty * (mode === 'boss' ? 50 : mode === 'speed' ? 15 : 25),
  };
}

export const useGameStore = create<GameState>()(
  persist(
    (set, get) => ({
      level: 1,
      xp: 0,
      xpToNextLevel: XP_BASE,
      streak: 0,
      totalSolved: 0,
      accuracy: 0,
      achievements: [...ACHIEVEMENTS],
      unlockedThemes: ['default'],
      currentProblem: null,
      gameMode: 'speed',
      timeLeft: 30,
      isPlaying: false,
      score: 0,
      sessionStartTime: 0,

      startGame: (mode) => {
        set({
          gameMode: mode,
          isPlaying: true,
          score: 0,
          sessionStartTime: Date.now(),
          timeLeft: mode === 'boss' ? 120 : mode === 'speed' ? 30 : 60,
        });
        get().generateProblem();
      },

      generateProblem: () => {
        const { level, gameMode } = get();
        const difficulty = Math.min(Math.ceil(level / 10), 5);
        const problem = generateRandomProblem(difficulty, gameMode);
        set({ currentProblem: problem, timeLeft: problem.timeLimit || 30 });
      },

      submitAnswer: (answer) => {
        const { currentProblem, streak, totalSolved, accuracy, addXP, generateProblem, unlockAchievement, checkAchievements } = get();
        if (!currentProblem) return false;

        const isCorrect = Math.abs(Number(answer) - Number(currentProblem.answer)) < 0.01;
        
        if (isCorrect) {
          const newStreak = streak + 1;
          const newTotal = totalSolved + 1;
          const newAccuracy = Math.round(((accuracy * totalSolved + 100) / newTotal) * 10) / 10;
          
          addXP(currentProblem.xpReward);
          
          set({ 
            streak: newStreak, 
            totalSolved: newTotal,
            accuracy: newAccuracy,
            score: get().score + currentProblem.xpReward,
          });

          // Check achievements
          if (newTotal === 1) unlockAchievement('first_solve');
          if (newStreak >= 50) unlockAchievement('streak_king');
          
          checkAchievements();
          generateProblem();
          
          return true;
        } else {
          set({ streak: 0 });
          return false;
        }
      },

      endGame: () => {
        set({
          isPlaying: false,
          currentProblem: null,
          streak: 0,
        });
      },

      resetStats: () => {
        set({
          level: 1,
          xp: 0,
          xpToNextLevel: XP_BASE,
          streak: 0,
          totalSolved: 0,
          accuracy: 0,
          achievements: [...ACHIEVEMENTS],
          unlockedThemes: ['default'],
        });
      },

      unlockAchievement: (id) => {
        const { achievements } = get();
        const achievement = achievements.find(a => a.id === id);
        if (achievement && !achievement.unlockedAt) {
          set({
            achievements: achievements.map(a => 
              a.id === id ? { ...a, unlockedAt: Date.now(), progress: a.maxProgress } : a
            )
          });
        }
      },

      checkAchievements: () => {
        const { level, accuracy } = get();
        
        if (level >= 10) get().unlockAchievement('level_10');
        if (level >= 50) get().unlockAchievement('level_50');
        if (accuracy >= 95) get().unlockAchievement('accuracy_master');
      },

      addXP: (amount) => {
        const { level, xp, xpToNextLevel, unlockedThemes } = get();
        const newXP = xp + amount;
        
        if (newXP >= xpToNextLevel) {
          const newLevel = level + 1;
          const newXPToNext = Math.floor(XP_BASE * Math.pow(XP_MULTIPLIER, newLevel - 1));
          const remainingXP = newXP - xpToNextLevel;
          
          // Unlock themes at certain levels
          const newUnlockedThemes = [...unlockedThemes];
          if (newLevel === 5 && !newUnlockedThemes.includes('blue')) newUnlockedThemes.push('blue');
          if (newLevel === 10 && !newUnlockedThemes.includes('purple')) newUnlockedThemes.push('purple');
          if (newLevel === 20 && !newUnlockedThemes.includes('green')) newUnlockedThemes.push('green');
          if (newLevel === 35 && !newUnlockedThemes.includes('orange')) newUnlockedThemes.push('orange');
          if (newLevel === 50 && !newUnlockedThemes.includes('pink')) newUnlockedThemes.push('pink');
          
          set({
            level: newLevel,
            xp: remainingXP,
            xpToNextLevel: newXPToNext,
            unlockedThemes: newUnlockedThemes,
          });
        } else {
          set({ xp: newXP });
        }
      },

      getLevelProgress: () => {
        const { xp, xpToNextLevel } = get();
        return (xp / xpToNextLevel) * 100;
      },
    }),
    {
      name: 'omniclalc-game',
    }
  )
);
