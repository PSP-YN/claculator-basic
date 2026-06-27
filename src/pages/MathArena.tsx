import { useState, useEffect, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { 
  Gamepad2, 
  Trophy, 
  Flame, 
  Zap, 
  Target,
  Clock,
  ChevronRight,
  Lock,
  Check,
  X,
  RotateCcw,
  Lightbulb,
  Medal,
  Crown,
  Award,
  Star,
  Sparkles,
  TrendingUp
} from 'lucide-react';
import { useGameStore } from '../stores/gameStore';
import { useMobileStore } from '../stores/mobileStore';
import { Button } from '../components/ui/button';
import { cn } from '../lib/utils';

// Web Audio API sound effects
const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
let audioCtx: AudioContext | null = null;

function getAudioCtx() {
  if (!audioCtx) {
    audioCtx = new AudioCtx();
  }
  return audioCtx;
}

function playTone(frequency: number, duration: number, type: OscillatorType = 'sine', volume = 0.15) {
  try {
    const ctx = getAudioCtx();
    const oscillator = ctx.createOscillator();
    const gainNode = ctx.createGain();
    
    oscillator.type = type;
    oscillator.frequency.setValueAtTime(frequency, ctx.currentTime);
    
    gainNode.gain.setValueAtTime(volume, ctx.currentTime);
    gainNode.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + duration);
    
    oscillator.connect(gainNode);
    gainNode.connect(ctx.destination);
    
    oscillator.start(ctx.currentTime);
    oscillator.stop(ctx.currentTime + duration);
  } catch (e) {
    // Audio not available
  }
}

function playCorrectSound() {
  playTone(523.25, 0.1, 'sine', 0.12);
  setTimeout(() => playTone(659.25, 0.1, 'sine', 0.12), 80);
  setTimeout(() => playTone(783.99, 0.15, 'sine', 0.12), 160);
}

function playWrongSound() {
  playTone(200, 0.2, 'sawtooth', 0.08);
  setTimeout(() => playTone(150, 0.3, 'sawtooth', 0.08), 150);
}

function playComboSound(combo: number) {
  const baseFreq = 523.25 + (combo * 30);
  playTone(baseFreq, 0.08, 'sine', 0.1);
  setTimeout(() => playTone(baseFreq + 100, 0.08, 'sine', 0.1), 60);
  setTimeout(() => playTone(baseFreq + 200, 0.12, 'sine', 0.1), 120);
}

function playLevelUpSound() {
  const notes = [523.25, 587.33, 659.25, 783.99, 880, 1046.5];
  notes.forEach((freq, i) => {
    setTimeout(() => playTone(freq, 0.15, 'sine', 0.1), i * 80);
  });
}

const gameModes = [
  { 
    id: 'speed', 
    name: 'Speed Run', 
    description: 'Solve as many as you can in 60 seconds',
    icon: Zap,
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-500/10',
    borderColor: 'hover:border-yellow-500/30'
  },
  { 
    id: 'puzzle', 
    name: 'Puzzle Mode', 
    description: 'Logic and pattern problems',
    icon: Target,
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/10',
    borderColor: 'hover:border-purple-500/30'
  },
  { 
    id: 'boss', 
    name: 'Boss Level', 
    description: 'Complex multi-step challenges',
    icon: Crown,
    color: 'text-red-500',
    bgColor: 'bg-red-500/10',
    borderColor: 'hover:border-red-500/30'
  },
  { 
    id: 'daily', 
    name: 'Daily Challenge', 
    description: 'New challenge every day',
    icon: Award,
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10',
    borderColor: 'hover:border-blue-500/30'
  },
];

const difficultyColors = [
  'bg-green-500/20 text-green-600 dark:text-green-400',
  'bg-blue-500/20 text-blue-600 dark:text-blue-400',
  'bg-yellow-500/20 text-yellow-600 dark:text-yellow-400',
  'bg-orange-500/20 text-orange-600 dark:text-orange-400',
  'bg-red-500/20 text-red-600 dark:text-red-400',
];

const difficultyLabels = ['Easy', 'Medium', 'Hard', 'Expert', 'Master'];

// Floating score animation component
function FloatingScore({ score, x, y }: { score: number; x: number; y: number }) {
  return (
    <motion.div
      initial={{ opacity: 1, y: 0, scale: 1 }}
      animate={{ opacity: 0, y: -80, scale: 1.5 }}
      exit={{ opacity: 0 }}
      transition={{ duration: 0.8, ease: 'easeOut' }}
      className="fixed pointer-events-none z-50 font-bold text-2xl text-green-500"
      style={{ left: x, top: y }}
    >
      +{score}
    </motion.div>
  );
}

// Confetti particle
function ConfettiParticle({ index }: { index: number }) {
  const colors = ['bg-blue-500', 'bg-green-500', 'bg-yellow-500', 'bg-purple-500', 'bg-pink-500', 'bg-red-500'];
  const color = colors[index % colors.length];
  return (
    <motion.div
      initial={{ 
        opacity: 1, 
        y: 0, 
        x: 0, 
        scale: 1,
        rotate: 0 
      }}
      animate={{ 
        opacity: 0, 
        y: 200 + Math.random() * 300, 
        x: (Math.random() - 0.5) * 200, 
        scale: 0,
        rotate: Math.random() * 720 
      }}
      transition={{ duration: 1 + Math.random() * 1.5, ease: 'easeOut' }}
      className={cn('absolute w-2 h-2 rounded-full', color)}
      style={{ left: `${50 + (Math.random() - 0.5) * 40}%`, top: `${40 + (Math.random() - 0.5) * 20}%` }}
    />
  );
}

export default function MathArena() {
  const [, setSelectedMode] = useState<string | null>(null);
  const [answer, setAnswer] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [gameTime, setGameTime] = useState(0);
  const [showResults, setShowResults] = useState(false);
  const [comboCount, setComboCount] = useState(0);
  const [floatingScores, setFloatingScores] = useState<Array<{id: number; score: number; x: number; y: number}>>([]);
  const [showConfetti, setShowConfetti] = useState(false);
  const [streakMultiplier, setStreakMultiplier] = useState(1);
  const [timeWarning, setTimeWarning] = useState(false);
  const [lastAnswerTime, setLastAnswerTime] = useState(0);
  const scoreIdRef = useRef(0);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const { 
    level, 
    xp, 
    xpToNextLevel, 
    streak, 
    totalSolved, 
    accuracy,
    achievements,
    unlockedThemes,
    currentProblem,
    timeLeft,
    isPlaying,
    score,
    startGame,
    submitAnswer,
    endGame,
    getLevelProgress
  } = useGameStore();

  const { vibrate } = useMobileStore();

  // Timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && timeLeft > 0) {
      interval = setInterval(() => {
        setGameTime(prev => prev + 1);
        setTimeWarning(timeLeft <= 10);
      }, 1000);
    } else if (isPlaying && timeLeft <= 0) {
      handleEndGame();
    }
    return () => clearInterval(interval);
  }, [isPlaying, timeLeft]);

  // Focus input when game starts
  useEffect(() => {
    if (isPlaying && inputRef.current) {
      inputRef.current.focus();
    }
  }, [isPlaying, currentProblem]);

  // Streak multiplier
  useEffect(() => {
    if (comboCount >= 10) setStreakMultiplier(3);
    else if (comboCount >= 5) setStreakMultiplier(2);
    else setStreakMultiplier(1);
  }, [comboCount]);

  const addFloatingScore = (scoreAmount: number) => {
    const id = scoreIdRef.current++;
    const x = 50 + Math.random() * 20;
    const y = 40 + Math.random() * 10;
    setFloatingScores(prev => [...prev, { id, score: scoreAmount, x, y }]);
    setTimeout(() => {
      setFloatingScores(prev => prev.filter(s => s.id !== id));
    }, 900);
  };

  const handleStartGame = (mode: string) => {
    vibrate('medium');
    setSelectedMode(mode);
    setAnswer('');
    setShowHint(false);
    setFeedback(null);
    setGameTime(0);
    setShowResults(false);
    setComboCount(0);
    setStreakMultiplier(1);
    setTimeWarning(false);
    setShowConfetti(false);
    startGame(mode as any);
  };

  const handleSubmit = () => {
    if (!answer) return;
    
    const now = Date.now();
    const timeSinceLastAnswer = now - lastAnswerTime;
    setLastAnswerTime(now);
    
    const isCorrect = submitAnswer(parseFloat(answer));
    
    if (isCorrect) {
      playCorrectSound();
      vibrate('success');
      setFeedback('correct');
      const newCombo = comboCount + 1;
      setComboCount(newCombo);
      
      // Streak multiplier effects
      if (newCombo === 5) {
        playComboSound(5);
      } else if (newCombo === 10) {
        playComboSound(10);
      } else if (newCombo > 0 && newCombo % 3 === 0) {
        playComboSound(newCombo);
      }
      
      // Speed bonus
      const speedBonus = timeSinceLastAnswer < 3000 ? Math.floor((3000 - timeSinceLastAnswer) / 100) : 0;
      const comboBonus = newCombo * streakMultiplier * 5;
      const totalBonus = speedBonus + comboBonus;
      
      if (totalBonus > 0) {
        addFloatingScore(totalBonus);
      }
      
      // Show confetti on streaks
      if (newCombo >= 5 && newCombo % 5 === 0) {
        setShowConfetti(true);
        setTimeout(() => setShowConfetti(false), 1500);
      }
    } else {
      playWrongSound();
      vibrate('error');
      setFeedback('wrong');
      setComboCount(0);
      setStreakMultiplier(1);
    }
    
    setAnswer('');
    setShowHint(false);
    
    setTimeout(() => setFeedback(null), 400);
  };

  const handleEndGame = () => {
    endGame();
    setShowResults(true);
    setSelectedMode(null);
    
    // Check for level up
    if (getLevelProgress() >= 100) {
      playLevelUpSound();
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 2500);
    }
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!isPlaying) return;
    
    if (e.key === 'Enter') {
      e.preventDefault();
      handleSubmit();
    } else if (e.key === 'Backspace') {
      setAnswer(prev => prev.slice(0, -1));
    } else if (e.key === '-' && answer.length === 0) {
      setAnswer('-');
    } else if (e.key === '.') {
      setAnswer(prev => prev.includes('.') ? prev : prev + '.');
    } else if (/^[0-9]$/.test(e.key)) {
      setAnswer(prev => prev + e.key);
    }
  }, [isPlaying, answer]);

  useEffect(() => {
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleKeyDown]);

  // Mode Selection Screen
  if (!isPlaying && !showResults) {
    return (
      <div className="h-full overflow-auto">
        {/* Header Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card rounded-2xl p-4 border border-border/50"
          >
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Trophy className="w-4 h-4" />
              <span className="text-xs font-semibold uppercase tracking-wider">Level</span>
            </div>
            <div className="text-2xl font-bold">{level}</div>
            <div className="mt-2 h-1.5 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full bg-blue-500 rounded-full transition-all"
                style={{ width: `${getLevelProgress()}%` }}
              />
            </div>
            <div className="text-xs text-muted-foreground mt-1">
              {xp} / {xpToNextLevel} XP
            </div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.05 }}
            className="bg-card rounded-2xl p-4 border border-border/50"
          >
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Flame className="w-4 h-4 text-orange-500" />
              <span className="text-xs font-semibold uppercase tracking-wider">Streak</span>
            </div>
            <div className="text-2xl font-bold">{streak}</div>
            <div className="text-xs text-muted-foreground">Best streak</div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="bg-card rounded-2xl p-4 border border-border/50"
          >
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Target className="w-4 h-4 text-green-500" />
              <span className="text-xs font-semibold uppercase tracking-wider">Accuracy</span>
            </div>
            <div className="text-2xl font-bold">{accuracy}%</div>
            <div className="text-xs text-muted-foreground">{totalSolved} solved</div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.15 }}
            className="bg-card rounded-2xl p-4 border border-border/50"
          >
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Medal className="w-4 h-4 text-yellow-500" />
              <span className="text-xs font-semibold uppercase tracking-wider">Themes</span>
            </div>
            <div className="text-2xl font-bold">{unlockedThemes.length}</div>
            <div className="text-xs text-muted-foreground">{6 - unlockedThemes.length} locked</div>
          </motion.div>
        </div>

        {/* Game Modes */}
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Gamepad2 className="w-5 h-5 text-primary" />
          Select Game Mode
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {gameModes.map((mode, i) => (
            <motion.button
              key={mode.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.08 }}
              whileHover={{ scale: 1.01 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleStartGame(mode.id)}
              className={cn(
                "bg-card rounded-2xl p-5 text-left border border-border/50",
                "transition-all duration-200",
                mode.borderColor,
                "hover:shadow-md"
              )}
            >
              <div className="flex items-start gap-4">
                <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center shrink-0", mode.bgColor)}>
                  <mode.icon className={cn("w-6 h-6", mode.color)} />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-semibold text-lg">{mode.name}</h4>
                  <p className="text-muted-foreground text-sm">{mode.description}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground shrink-0 mt-1" />
              </div>
            </motion.button>
          ))}
        </div>

        {/* Achievements */}
        <h3 className="text-lg font-semibold mb-4 mt-8 flex items-center gap-2">
          <Award className="w-5 h-5 text-primary" />
          Achievements
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-2">
          {achievements.map((achievement) => (
            <motion.div
              key={achievement.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className={cn(
                "flex items-center gap-3 p-3 rounded-xl border transition-all",
                achievement.unlockedAt 
                  ? "bg-primary/5 border-primary/20" 
                  : "bg-muted/30 border-transparent"
              )}
            >
              <div className={cn(
                "w-10 h-10 rounded-lg flex items-center justify-center text-lg shrink-0",
                achievement.unlockedAt ? "bg-primary/20" : "bg-muted"
              )}>
                {achievement.unlockedAt ? achievement.icon : <Lock className="w-4 h-4 text-muted-foreground" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm truncate flex items-center gap-1">
                  {achievement.name}
                  {achievement.unlockedAt && <Sparkles className="w-3 h-3 text-yellow-500 shrink-0" />}
                </div>
                <div className="text-xs text-muted-foreground truncate">{achievement.description}</div>
                {!achievement.unlockedAt && (
                  <div className="mt-1 h-1 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary/40 rounded-full transition-all"
                      style={{ width: `${(achievement.progress / achievement.maxProgress) * 100}%` }}
                    />
                  </div>
                )}
              </div>
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  // Results Screen
  if (showResults) {
    return (
      <motion.div 
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        className="h-full flex flex-col items-center justify-center p-4"
      >
        <motion.div
          initial={{ scale: 0.85, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", stiffness: 200, damping: 20 }}
          className="bg-card rounded-3xl p-8 max-w-md w-full text-center border border-border/50 shadow-lg relative overflow-hidden"
        >
          {/* Confetti */}
          {showConfetti && (
            <div className="absolute inset-0 pointer-events-none">
              {Array.from({ length: 30 }).map((_, i) => (
                <ConfettiParticle key={i} index={i} />
              ))}
            </div>
          )}

          <div className="w-16 h-16 rounded-2xl bg-blue-500/10 flex items-center justify-center mx-auto mb-4">
            <Trophy className="w-8 h-8 text-blue-500" />
          </div>
          
          <h2 className="text-2xl font-bold mb-1">Game Complete!</h2>
          <p className="text-muted-foreground mb-6 text-sm">Here's how you performed:</p>
          
          <div className="grid grid-cols-3 gap-3 mb-6">
            <div className="bg-muted/50 rounded-xl p-3">
              <div className="text-xl font-bold">{score}</div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Score</div>
            </div>
            <div className="bg-muted/50 rounded-xl p-3">
              <div className="text-xl font-bold">{Math.floor(gameTime / 60)}:{(gameTime % 60).toString().padStart(2, '0')}</div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Time</div>
            </div>
            <div className="bg-muted/50 rounded-xl p-3">
              <div className="text-xl font-bold">{accuracy}%</div>
              <div className="text-[10px] text-muted-foreground uppercase tracking-wider">Accuracy</div>
            </div>
          </div>

          {comboCount >= 5 && (
            <motion.div
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              className="flex items-center justify-center gap-2 mb-4 text-sm text-orange-500 bg-orange-500/10 rounded-xl py-2"
            >
              <Flame className="w-4 h-4" />
              Best streak: {comboCount}
            </motion.div>
          )}
          
          <div className="flex gap-2">
            <Button size="lg" className="flex-1" onClick={() => setShowResults(false)}>
              <RotateCcw className="w-4 h-4 mr-2" />
              Play Again
            </Button>
            <Button size="lg" variant="outline" className="shrink-0" onClick={() => setShowResults(false)}>
              <Star className="w-4 h-4" />
            </Button>
          </div>
        </motion.div>
      </motion.div>
    );
  }

  // Game Screen
  return (
    <div className="h-full flex flex-col max-w-2xl mx-auto">
      {/* Floating scores */}
      <AnimatePresence>
        {floatingScores.map(s => (
          <FloatingScore key={s.id} score={s.score} x={s.x} y={s.y} />
        ))}
      </AnimatePresence>

      {/* Confetti overlay */}
      {showConfetti && (
        <div className="fixed inset-0 pointer-events-none z-50">
          {Array.from({ length: 20 }).map((_, i) => (
            <ConfettiParticle key={i} index={i} />
          ))}
        </div>
      )}

      {/* Game Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <div className={cn(
            "flex items-center gap-1.5 bg-card px-3 py-1.5 rounded-full border border-border/50",
            timeWarning && "animate-pulse border-red-500/50"
          )}>
            <Clock className={cn("w-3.5 h-3.5", timeWarning ? "text-red-500" : "text-blue-500")} />
            <span className={cn("font-semibold text-sm tabular-nums", timeWarning && "text-red-500")}>{timeLeft}s</span>
          </div>
          <div className={cn(
            "flex items-center gap-1.5 bg-card px-3 py-1.5 rounded-full border border-border/50",
            comboCount >= 5 && "border-orange-500/30 bg-orange-500/5"
          )}>
            <Flame className={cn(
              "w-3.5 h-3.5",
              comboCount >= 10 ? "text-red-500" : comboCount >= 5 ? "text-orange-500" : "text-muted-foreground"
            )} />
            <span className={cn(
              "font-semibold text-sm tabular-nums",
              comboCount >= 10 && "text-red-500",
              comboCount >= 5 && comboCount < 10 && "text-orange-500"
            )}>{streak}</span>
          </div>
          <div className="flex items-center gap-1.5 bg-card px-3 py-1.5 rounded-full border border-border/50">
            <Star className="w-3.5 h-3.5 text-yellow-500" />
            <span className="font-semibold text-sm tabular-nums">{score}</span>
          </div>
        </div>

        {/* Combo multiplier indicator */}
        {streakMultiplier > 1 && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="flex items-center gap-1 bg-gradient-to-r from-orange-500 to-red-500 text-white px-3 py-1 rounded-full text-xs font-bold shadow-lg"
          >
            <TrendingUp className="w-3 h-3" />
            x{streakMultiplier}
          </motion.div>
        )}

        <Button variant="ghost" size="sm" onClick={handleEndGame} className="text-muted-foreground">
          <X className="w-4 h-4 mr-1" />
          End
        </Button>
      </div>

      {/* Problem */}
      <div className="flex-1 flex flex-col items-center justify-center px-4">
        <AnimatePresence mode="wait">
          {currentProblem && (
            <motion.div
              key={currentProblem.id}
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -40 }}
              transition={{ type: "spring", stiffness: 200, damping: 25 }}
              className="text-center w-full"
            >
              <div className="mb-3">
                <span className={cn(
                  "text-[11px] font-semibold px-2.5 py-1 rounded-full uppercase tracking-wider",
                  difficultyColors[currentProblem.difficulty - 1]
                )}>
                  {difficultyLabels[currentProblem.difficulty - 1]}
                </span>
              </div>
              
              <h2 className="text-2xl md:text-3xl font-bold mb-6 leading-relaxed">
                {currentProblem.question}
              </h2>
              
              {showHint && currentProblem.hint && (
                <motion.div
                  initial={{ opacity: 0, y: -10, scale: 0.95 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 mb-4"
                >
                  <div className="flex items-center gap-2 text-yellow-600 dark:text-yellow-400 mb-1">
                    <Lightbulb className="w-4 h-4" />
                    <span className="font-medium text-sm">Hint</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{currentProblem.hint}</p>
                </motion.div>
              )}
              
              {/* Answer Input */}
              <div className="relative max-w-[200px] mx-auto">
                <input
                  ref={inputRef}
                  type="text"
                  value={answer}
                  readOnly
                  className={cn(
                    "w-full h-14 text-center text-2xl font-bold rounded-2xl border-2 bg-card",
                    "focus:outline-none focus:ring-2 focus:ring-primary/20",
                    feedback === 'correct' && "border-green-500 text-green-600 bg-green-500/5",
                    feedback === 'wrong' && "border-red-500 text-red-600 bg-red-500/5",
                    !feedback && "border-border"
                  )}
                  placeholder="?"
                  autoFocus
                />
                {feedback === 'correct' && (
                  <motion.div
                    key="correct"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                  >
                    <Check className="w-6 h-6 text-green-500" />
                  </motion.div>
                )}
                {feedback === 'wrong' && (
                  <motion.div
                    key="wrong"
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    exit={{ scale: 0 }}
                    className="absolute right-3 top-1/2 -translate-y-1/2"
                  >
                    <X className="w-6 h-6 text-red-500" />
                  </motion.div>
                )}
              </div>

              {/* Combo indicator */}
              {comboCount >= 3 && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="mt-3"
                >
                  <span className={cn(
                    "text-xs font-bold uppercase tracking-widest",
                    comboCount >= 10 && "text-red-500",
                    comboCount >= 5 && comboCount < 10 && "text-orange-500",
                    comboCount < 5 && "text-yellow-500"
                  )}>
                    {comboCount >= 10 ? "🔥 INSANE!" : comboCount >= 7 ? "⚡ AMAZING!" : comboCount >= 5 ? "✨ GREAT!" : "👍 GOOD!"}
                  </span>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className="space-y-3">
        {/* Hint Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowHint(!showHint)}
          className="w-full text-muted-foreground"
        >
          <Lightbulb className="w-3.5 h-3.5 mr-2" />
          {showHint ? 'Hide Hint' : 'Show Hint'}
        </Button>

        {/* Numpad */}
        <div className="grid grid-cols-4 gap-2">
          {[7, 8, 9].map(n => (
            <motion.button
              key={n}
              whileTap={{ scale: 0.93 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
              onClick={() => setAnswer(prev => prev + n)}
              className="h-14 rounded-xl bg-gray-100 dark:bg-zinc-800 text-lg font-semibold hover:bg-gray-200 dark:hover:bg-zinc-700 active:bg-gray-300 dark:active:bg-zinc-600 transition-colors"
            >
              {n}
            </motion.button>
          ))}
          <motion.button
            whileTap={{ scale: 0.93 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
            onClick={() => setAnswer(prev => prev.slice(0, -1))}
            className="h-14 rounded-xl bg-gray-200 dark:bg-zinc-700 text-gray-600 dark:text-gray-400 flex items-center justify-center hover:bg-gray-300 dark:hover:bg-zinc-600 transition-colors"
          >
            <ChevronRight className="w-5 h-5 rotate-180" />
          </motion.button>

          {[4, 5, 6].map(n => (
            <motion.button
              key={n}
              whileTap={{ scale: 0.93 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
              onClick={() => setAnswer(prev => prev + n)}
              className="h-14 rounded-xl bg-gray-100 dark:bg-zinc-800 text-lg font-semibold hover:bg-gray-200 dark:hover:bg-zinc-700 active:bg-gray-300 dark:active:bg-zinc-600 transition-colors"
            >
              {n}
            </motion.button>
          ))}
          <motion.button
            whileTap={{ scale: 0.93 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
            onClick={() => setAnswer(prev => prev.startsWith('-') ? prev.slice(1) : '-' + prev)}
            className="h-14 rounded-xl bg-gray-200 dark:bg-zinc-700 text-gray-700 dark:text-gray-300 text-sm font-semibold hover:bg-gray-300 dark:hover:bg-zinc-600 transition-colors"
          >
            ±
          </motion.button>

          {[1, 2, 3].map(n => (
            <motion.button
              key={n}
              whileTap={{ scale: 0.93 }}
              transition={{ type: "spring", stiffness: 400, damping: 17 }}
              onClick={() => setAnswer(prev => prev + n)}
              className="h-14 rounded-xl bg-gray-100 dark:bg-zinc-800 text-lg font-semibold hover:bg-gray-200 dark:hover:bg-zinc-700 active:bg-gray-300 dark:active:bg-zinc-600 transition-colors"
            >
              {n}
            </motion.button>
          ))}
          <motion.button
            whileTap={{ scale: 0.93 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
            onClick={handleSubmit}
            className="h-14 rounded-xl bg-blue-500 text-white row-span-2 flex items-center justify-center hover:bg-blue-600 active:bg-blue-700 transition-colors shadow-sm shadow-blue-500/20"
          >
            <Check className="w-6 h-6" />
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.93 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
            onClick={() => setAnswer(prev => prev + '0')}
            className="h-14 rounded-xl bg-gray-100 dark:bg-zinc-800 text-lg font-semibold hover:bg-gray-200 dark:hover:bg-zinc-700 active:bg-gray-300 dark:active:bg-zinc-600 transition-colors col-span-2"
          >
            0
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.93 }}
            transition={{ type: "spring", stiffness: 400, damping: 17 }}
            onClick={() => setAnswer(prev => prev.includes('.') ? prev : prev + '.')}
            className="h-14 rounded-xl bg-gray-100 dark:bg-zinc-800 text-lg font-semibold hover:bg-gray-200 dark:hover:bg-zinc-700 active:bg-gray-300 dark:active:bg-zinc-600 transition-colors"
          >
            .
          </motion.button>
        </div>
      </div>
    </div>
  );
}
