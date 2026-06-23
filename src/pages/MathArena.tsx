import { useState, useEffect, useCallback } from 'react';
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
  Award
} from 'lucide-react';
import { useGameStore } from '../stores/gameStore';
import { useMobileStore } from '../stores/mobileStore';
import { Button } from '../components/ui/button';
import { cn } from '../lib/utils';

const gameModes = [
  { 
    id: 'speed', 
    name: 'Speed Run', 
    description: 'Solve as many as you can in 60 seconds',
    icon: Zap,
    color: 'text-yellow-500',
    bgColor: 'bg-yellow-500/10'
  },
  { 
    id: 'puzzle', 
    name: 'Puzzle Mode', 
    description: 'Logic and pattern problems',
    icon: Target,
    color: 'text-purple-500',
    bgColor: 'bg-purple-500/10'
  },
  { 
    id: 'boss', 
    name: 'Boss Level', 
    description: 'Complex multi-step challenges',
    icon: Crown,
    color: 'text-red-500',
    bgColor: 'bg-red-500/10'
  },
  { 
    id: 'daily', 
    name: 'Daily Challenge', 
    description: 'New challenge every day',
    icon: Award,
    color: 'text-blue-500',
    bgColor: 'bg-blue-500/10'
  },
];

export default function MathArena() {
  const [, setSelectedMode] = useState<string | null>(null);
  const [answer, setAnswer] = useState('');
  const [showHint, setShowHint] = useState(false);
  const [feedback, setFeedback] = useState<'correct' | 'wrong' | null>(null);
  const [gameTime, setGameTime] = useState(0);
  const [showResults, setShowResults] = useState(false);
  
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
    // gameMode - tracked by isPlaying and store state
    timeLeft,
    isPlaying,
    score,
    startGame,
    submitAnswer,
    endGame,
    // generateProblem - handled by store
    getLevelProgress
  } = useGameStore();

  const { vibrate } = useMobileStore();

  // Timer
  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isPlaying && timeLeft > 0) {
      interval = setInterval(() => {
        setGameTime(prev => prev + 1);
      }, 1000);
    } else if (isPlaying && timeLeft === 0) {
      handleEndGame();
    }
    return () => clearInterval(interval);
  }, [isPlaying, timeLeft]);

  const handleStartGame = (mode: string) => {
    vibrate('medium');
    setSelectedMode(mode);
    setAnswer('');
    setShowHint(false);
    setFeedback(null);
    setGameTime(0);
    setShowResults(false);
    startGame(mode as any);
  };

  const handleSubmit = () => {
    if (!answer) return;
    
    const isCorrect = submitAnswer(parseFloat(answer));
    
    if (isCorrect) {
      vibrate('success');
      setFeedback('correct');
    } else {
      vibrate('error');
      setFeedback('wrong');
    }
    
    setAnswer('');
    setShowHint(false);
    
    setTimeout(() => setFeedback(null), 500);
  };

  const handleEndGame = () => {
    endGame();
    setShowResults(true);
    setSelectedMode(null);
  };

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (!isPlaying) return;
    
    if (e.key === 'Enter') {
      handleSubmit();
    } else if (e.key >= '0' && e.key <= '9') {
      setAnswer(prev => prev + e.key);
    } else if (e.key === '.') {
      setAnswer(prev => prev.includes('.') ? prev : prev + '.');
    } else if (e.key === 'Backspace') {
      setAnswer(prev => prev.slice(0, -1));
    } else if (e.key === '-') {
      setAnswer(prev => prev.startsWith('-') ? prev.slice(1) : '-' + prev);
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
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="bg-card rounded-2xl p-4"
          >
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Trophy className="w-4 h-4" />
              <span className="text-xs font-medium uppercase">Level</span>
            </div>
            <div className="text-3xl font-bold">{level}</div>
            <div className="mt-2 h-2 bg-muted rounded-full overflow-hidden">
              <div 
                className="h-full bg-primary rounded-full transition-all"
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
            transition={{ delay: 0.1 }}
            className="bg-card rounded-2xl p-4"
          >
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Flame className="w-4 h-4 text-orange-500" />
              <span className="text-xs font-medium uppercase">Streak</span>
            </div>
            <div className="text-3xl font-bold">{streak}</div>
            <div className="text-xs text-muted-foreground">Best problems</div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="bg-card rounded-2xl p-4"
          >
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Target className="w-4 h-4 text-green-500" />
              <span className="text-xs font-medium uppercase">Accuracy</span>
            </div>
            <div className="text-3xl font-bold">{accuracy}%</div>
            <div className="text-xs text-muted-foreground">{totalSolved} solved</div>
          </motion.div>

          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="bg-card rounded-2xl p-4"
          >
            <div className="flex items-center gap-2 text-muted-foreground mb-1">
              <Medal className="w-4 h-4 text-yellow-500" />
              <span className="text-xs font-medium uppercase">Themes</span>
            </div>
            <div className="text-3xl font-bold">{unlockedThemes.length}</div>
            <div className="text-xs text-muted-foreground">{6 - unlockedThemes.length} locked</div>
          </motion.div>
        </div>

        {/* Game Modes */}
        <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
          <Gamepad2 className="w-5 h-5 text-primary" />
          Select Game Mode
        </h3>
        
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {gameModes.map((mode, i) => (
            <motion.button
              key={mode.id}
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: i * 0.1 }}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
              onClick={() => handleStartGame(mode.id)}
              className="game-card p-6 text-left"
            >
              <div className="flex items-start gap-4">
                <div className={cn("w-12 h-12 rounded-xl flex items-center justify-center", mode.bgColor)}>
                  <mode.icon className={cn("w-6 h-6", mode.color)} />
                </div>
                <div className="flex-1">
                  <h4 className="font-semibold text-lg">{mode.name}</h4>
                  <p className="text-muted-foreground text-sm">{mode.description}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-muted-foreground" />
              </div>
            </motion.button>
          ))}
        </div>

        {/* Achievements */}
        <h3 className="text-lg font-semibold mb-4 mt-8 flex items-center gap-2">
          <Award className="w-5 h-5 text-primary" />
          Achievements
        </h3>
        
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
          {achievements.map((achievement) => (
            <div
              key={achievement.id}
              className={cn(
                "flex items-center gap-3 p-3 rounded-xl border transition-colors",
                achievement.unlockedAt 
                  ? "bg-primary/5 border-primary/20" 
                  : "bg-muted/50 border-transparent"
              )}
            >
              <div className={cn(
                "w-10 h-10 rounded-lg flex items-center justify-center text-xl",
                achievement.unlockedAt ? "bg-primary/20" : "bg-muted"
              )}>
                {achievement.unlockedAt ? achievement.icon : <Lock className="w-4 h-4 text-muted-foreground" />}
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-medium text-sm truncate">{achievement.name}</div>
                <div className="text-xs text-muted-foreground">{achievement.description}</div>
                {!achievement.unlockedAt && (
                  <div className="mt-1 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full bg-primary/50 rounded-full"
                      style={{ width: `${(achievement.progress / achievement.maxProgress) * 100}%` }}
                    />
                  </div>
                )}
              </div>
            </div>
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
        className="h-full flex flex-col items-center justify-center p-8"
      >
        <motion.div
          initial={{ scale: 0.8, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          className="bg-card rounded-3xl p-8 max-w-md w-full text-center"
        >
          <div className="w-20 h-20 rounded-full bg-primary/20 flex items-center justify-center mx-auto mb-4">
            <Trophy className="w-10 h-10 text-primary" />
          </div>
          
          <h2 className="text-2xl font-bold mb-2">Game Complete!</h2>
          <p className="text-muted-foreground mb-6">Great effort! Here are your results:</p>
          
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div className="bg-muted/50 rounded-xl p-4">
              <div className="text-2xl font-bold">{score}</div>
              <div className="text-xs text-muted-foreground">Score</div>
            </div>
            <div className="bg-muted/50 rounded-xl p-4">
              <div className="text-2xl font-bold">{Math.floor(gameTime / 60)}:{(gameTime % 60).toString().padStart(2, '0')}</div>
              <div className="text-xs text-muted-foreground">Time</div>
            </div>
          </div>
          
          <Button size="lg" className="w-full" onClick={() => setShowResults(false)}>
            <RotateCcw className="w-4 h-4 mr-2" />
            Play Again
          </Button>
        </motion.div>
      </motion.div>
    );
  }

  // Game Screen
  return (
    <div className="h-full flex flex-col max-w-2xl mx-auto">
      {/* Game Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1 bg-card px-3 py-1.5 rounded-full">
            <Flame className="w-4 h-4 text-orange-500" />
            <span className="font-semibold">{streak}</span>
          </div>
          <div className="flex items-center gap-1 bg-card px-3 py-1.5 rounded-full">
            <Clock className="w-4 h-4 text-blue-500" />
            <span className="font-semibold">{timeLeft}s</span>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={handleEndGame}>
          <X className="w-4 h-4 mr-1" />
          End
        </Button>
      </div>

      {/* Problem */}
      <div className="flex-1 flex flex-col items-center justify-center">
        <AnimatePresence mode="wait">
          {currentProblem && (
            <motion.div
              key={currentProblem.id}
              initial={{ opacity: 0, x: 50 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -50 }}
              className="text-center w-full"
            >
              <div className="mb-2">
                <span className={cn(
                  "text-xs font-medium px-2 py-1 rounded-full",
                  currentProblem.difficulty === 1 && "bg-green-500/20 text-green-600",
                  currentProblem.difficulty === 2 && "bg-blue-500/20 text-blue-600",
                  currentProblem.difficulty === 3 && "bg-yellow-500/20 text-yellow-600",
                  currentProblem.difficulty === 4 && "bg-orange-500/20 text-orange-600",
                  currentProblem.difficulty === 5 && "bg-red-500/20 text-red-600",
                )}>
                  {['Easy', 'Medium', 'Hard', 'Expert', 'Master'][currentProblem.difficulty - 1]}
                </span>
              </div>
              
              <h2 className="text-3xl md:text-4xl font-bold mb-8">
                {currentProblem.question}
              </h2>
              
              {showHint && currentProblem.hint && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="bg-yellow-500/10 border border-yellow-500/20 rounded-xl p-4 mb-4"
                >
                  <div className="flex items-center gap-2 text-yellow-600 mb-1">
                    <Lightbulb className="w-4 h-4" />
                    <span className="font-medium">Hint</span>
                  </div>
                  <p className="text-sm text-muted-foreground">{currentProblem.hint}</p>
                </motion.div>
              )}
              
              {/* Answer Input */}
              <div className="relative max-w-xs mx-auto">
                <input
                  type="text"
                  value={answer}
                  readOnly
                  className={cn(
                    "w-full h-16 text-center text-2xl font-bold rounded-2xl border-2 bg-card",
                    "focus:outline-none focus:ring-2 focus:ring-primary/20",
                    feedback === 'correct' && "border-green-500 text-green-600",
                    feedback === 'wrong' && "border-red-500 text-red-600",
                    !feedback && "border-border"
                  )}
                  placeholder="?"
                />
                {feedback === 'correct' && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute right-4 top-1/2 -translate-y-1/2"
                  >
                    <Check className="w-6 h-6 text-green-500" />
                  </motion.div>
                )}
                {feedback === 'wrong' && (
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    className="absolute right-4 top-1/2 -translate-y-1/2"
                  >
                    <X className="w-6 h-6 text-red-500" />
                  </motion.div>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Controls */}
      <div className="space-y-4">
        {/* Hint Button */}
        <Button
          variant="ghost"
          size="sm"
          onClick={() => setShowHint(!showHint)}
          className="w-full"
        >
          <Lightbulb className="w-4 h-4 mr-2" />
          {showHint ? 'Hide Hint' : 'Show Hint'}
        </Button>

        {/* Numpad */}
        <div className="grid grid-cols-4 gap-2">
          {[7, 8, 9].map(n => (
            <motion.button
              key={n}
              whileTap={{ scale: 0.95 }}
              onClick={() => setAnswer(prev => prev + n)}
              className="h-14 rounded-xl bg-secondary text-xl font-semibold hover:bg-secondary/80"
            >
              {n}
            </motion.button>
          ))}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setAnswer(prev => prev.slice(0, -1))}
            className="h-14 rounded-xl bg-accent text-accent-foreground flex items-center justify-center"
          >
            <ChevronRight className="w-5 h-5 rotate-180" />
          </motion.button>

          {[4, 5, 6].map(n => (
            <motion.button
              key={n}
              whileTap={{ scale: 0.95 }}
              onClick={() => setAnswer(prev => prev + n)}
              className="h-14 rounded-xl bg-secondary text-xl font-semibold hover:bg-secondary/80"
            >
              {n}
            </motion.button>
          ))}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setAnswer(prev => prev.startsWith('-') ? prev.slice(1) : '-' + prev)}
            className="h-14 rounded-xl bg-accent text-accent-foreground text-lg font-semibold"
          >
            ±
          </motion.button>

          {[1, 2, 3].map(n => (
            <motion.button
              key={n}
              whileTap={{ scale: 0.95 }}
              onClick={() => setAnswer(prev => prev + n)}
              className="h-14 rounded-xl bg-secondary text-xl font-semibold hover:bg-secondary/80"
            >
              {n}
            </motion.button>
          ))}
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={handleSubmit}
            className="h-14 rounded-xl bg-primary text-primary-foreground row-span-2 flex items-center justify-center"
          >
            <Check className="w-6 h-6" />
          </motion.button>

          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setAnswer(prev => prev + '0')}
            className="h-14 rounded-xl bg-secondary text-xl font-semibold hover:bg-secondary/80 col-span-2"
          >
            0
          </motion.button>
          <motion.button
            whileTap={{ scale: 0.95 }}
            onClick={() => setAnswer(prev => prev.includes('.') ? prev : prev + '.')}
            className="h-14 rounded-xl bg-secondary text-xl font-semibold hover:bg-secondary/80"
          >
            .
          </motion.button>
        </div>
      </div>
    </div>
  );
}
