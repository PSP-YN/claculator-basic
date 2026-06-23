import { motion } from 'framer-motion';
import { 
  Settings2, 
  Moon, 
  Sun, 
  Monitor,
  Vibrate,
  Calculator,
  Trash2,
  RotateCcw,
  ChevronRight,
  Info,
  Github,
  Star,
  Award
} from 'lucide-react';
import { useThemeStore } from '../stores/themeStore';
import { useCalculatorStore } from '../stores/calculatorStore';
import { useGameStore } from '../stores/gameStore';
import { useMobileStore } from '../stores/mobileStore';
import { Button } from '../components/ui/button';
import { cn } from '../lib/utils';
import { toast } from 'sonner';

const themes = [
  { id: 'default', name: 'Default', color: 'bg-slate-500' },
  { id: 'blue', name: 'Ocean', color: 'bg-blue-500' },
  { id: 'purple', name: 'Lavender', color: 'bg-purple-500' },
  { id: 'green', name: 'Forest', color: 'bg-green-500' },
  { id: 'orange', name: 'Sunset', color: 'bg-orange-500' },
  { id: 'pink', name: 'Rose', color: 'bg-pink-500' },
];

export default function Settings() {
  const { theme, currentTheme, setTheme, setCurrentTheme } = useThemeStore();
  const { clearHistory, memory, memoryClear } = useCalculatorStore();
  const { level, unlockedThemes, resetStats } = useGameStore();
  const { hapticsEnabled, toggleHaptics, isNative } = useMobileStore();

  const handleClearHistory = () => {
    if (confirm('Are you sure you want to clear all calculation history?')) {
      clearHistory();
      toast.success('History cleared');
    }
  };

  const handleResetGame = () => {
    if (confirm('Are you sure you want to reset all game progress? This cannot be undone.')) {
      resetStats();
      toast.success('Game progress reset');
    }
  };

  const handleClearMemory = () => {
    memoryClear();
    toast.success('Calculator memory cleared');
  };

  return (
    <div className="h-full overflow-auto max-w-2xl mx-auto">
      {/* Header */}
      <div className="mb-6">
        <h2 className="text-2xl font-bold flex items-center gap-2">
          <Settings2 className="w-6 h-6 text-primary" />
          Settings
        </h2>
        <p className="text-muted-foreground text-sm">Customize your calculator experience</p>
      </div>

      <div className="space-y-6">
        {/* Appearance Section */}
        <section>
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Appearance
          </h3>
          
          {/* Theme Mode */}
          <div className="bg-card rounded-2xl p-4 mb-4">
            <label className="text-sm font-medium mb-3 block">Theme Mode</label>
            <div className="grid grid-cols-3 gap-2">
              <button
                onClick={() => setTheme('light')}
                className={cn(
                  "flex flex-col items-center gap-2 p-3 rounded-xl transition-colors",
                  theme === 'light' ? "bg-primary/10 text-primary" : "hover:bg-muted"
                )}
              >
                <Sun className="w-5 h-5" />
                <span className="text-xs font-medium">Light</span>
              </button>
              <button
                onClick={() => setTheme('dark')}
                className={cn(
                  "flex flex-col items-center gap-2 p-3 rounded-xl transition-colors",
                  theme === 'dark' ? "bg-primary/10 text-primary" : "hover:bg-muted"
                )}
              >
                <Moon className="w-5 h-5" />
                <span className="text-xs font-medium">Dark</span>
              </button>
              <button
                onClick={() => setTheme('system')}
                className={cn(
                  "flex flex-col items-center gap-2 p-3 rounded-xl transition-colors",
                  theme === 'system' ? "bg-primary/10 text-primary" : "hover:bg-muted"
                )}
              >
                <Monitor className="w-5 h-5" />
                <span className="text-xs font-medium">System</span>
              </button>
            </div>
          </div>

          {/* Accent Color */}
          <div className="bg-card rounded-2xl p-4">
            <div className="flex items-center justify-between mb-3">
              <label className="text-sm font-medium">Accent Color</label>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Award className="w-3 h-3" />
                Level {level}
              </div>
            </div>
            <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
              {themes.map((t) => {
                const isLocked = !unlockedThemes.includes(t.id);
                return (
                  <motion.button
                    key={t.id}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => !isLocked && setCurrentTheme(t.id as any)}
                    disabled={isLocked}
                    className={cn(
                      "relative aspect-square rounded-xl transition-all",
                      t.color,
                      currentTheme === t.id ? "ring-2 ring-offset-2 ring-primary scale-105" : "opacity-70 hover:opacity-100",
                      isLocked && "opacity-30 cursor-not-allowed"
                    )}
                  >
                    {isLocked && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <span className="text-white text-xs font-bold">🔒</span>
                      </div>
                    )}
                    {currentTheme === t.id && (
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-6 h-6 rounded-full bg-white/30 flex items-center justify-center">
                          <div className="w-2 h-2 rounded-full bg-white" />
                        </div>
                      </div>
                    )}
                  </motion.button>
                );
              })}
            </div>
            <p className="text-xs text-muted-foreground mt-3">
              Unlock more themes by leveling up in Math Arena. Current themes unlocked: {unlockedThemes.length}/6
            </p>
          </div>
        </section>

        {/* Calculator Section */}
        <section>
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Calculator
          </h3>
          <div className="bg-card rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-border flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center">
                  <Calculator className="w-4 h-4" />
                </div>
                <div>
                  <p className="font-medium">Memory Value</p>
                  <p className="text-sm text-muted-foreground">M = {memory}</p>
                </div>
              </div>
              <Button variant="ghost" size="sm" onClick={handleClearMemory} disabled={memory === 0}>
                Clear
              </Button>
            </div>
            <button
              onClick={handleClearHistory}
              className="w-full p-4 flex items-center justify-between hover:bg-muted/50 transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center">
                  <Trash2 className="w-4 h-4 text-destructive" />
                </div>
                <span className="font-medium text-destructive">Clear History</span>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>
        </section>

        {/* Game Section */}
        <section>
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            Math Arena
          </h3>
          <div className="bg-card rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-yellow-400 to-orange-500 flex items-center justify-center text-white font-bold">
                  {level}
                </div>
                <div>
                  <p className="font-medium">Current Level</p>
                  <p className="text-sm text-muted-foreground">Keep playing to unlock rewards</p>
                </div>
              </div>
            </div>
            <button
              onClick={handleResetGame}
              className="w-full p-4 flex items-center justify-between hover:bg-muted/50 transition-colors text-left"
            >
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-lg bg-destructive/10 flex items-center justify-center">
                  <RotateCcw className="w-4 h-4 text-destructive" />
                </div>
                <span className="font-medium text-destructive">Reset Progress</span>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </button>
          </div>
        </section>

        {/* Sound & Haptics */}
        {isNative && (
          <section>
            <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
              Sound & Haptics
            </h3>
            <div className="bg-card rounded-2xl overflow-hidden">
              <div className="p-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-lg bg-secondary flex items-center justify-center">
                    <Vibrate className="w-4 h-4" />
                  </div>
                  <span className="font-medium">Haptic Feedback</span>
                </div>
                <button
                  onClick={toggleHaptics}
                  className={cn(
                    "w-12 h-6 rounded-full transition-colors relative",
                    hapticsEnabled ? "bg-primary" : "bg-muted"
                  )}
                >
                  <motion.div
                    animate={{ x: hapticsEnabled ? 24 : 2 }}
                    className="absolute top-1 w-4 h-4 rounded-full bg-white shadow-sm"
                  />
                </button>
              </div>
            </div>
          </section>
        )}

        {/* About Section */}
        <section>
          <h3 className="text-sm font-semibold text-muted-foreground uppercase tracking-wider mb-3">
            About
          </h3>
          <div className="bg-card rounded-2xl overflow-hidden">
            <div className="p-4 border-b border-border">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-primary to-accent flex items-center justify-center">
                  <Calculator className="w-6 h-6 text-primary-foreground" />
                </div>
                <div>
                  <p className="font-semibold">OmniClalc</p>
                  <p className="text-sm text-muted-foreground">Version 1.0.0</p>
                </div>
              </div>
            </div>
            <a
              href="#"
              className="w-full p-4 flex items-center justify-between hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Info className="w-4 h-4" />
                <span className="font-medium">About OmniClalc</span>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </a>
            <a
              href="https://github.com"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full p-4 flex items-center justify-between hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Github className="w-4 h-4" />
                <span className="font-medium">Source Code</span>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </a>
            <a
              href="#"
              className="w-full p-4 flex items-center justify-between hover:bg-muted/50 transition-colors"
            >
              <div className="flex items-center gap-3">
                <Star className="w-4 h-4" />
                <span className="font-medium">Rate the App</span>
              </div>
              <ChevronRight className="w-4 h-4 text-muted-foreground" />
            </a>
          </div>
        </section>

        {/* Footer */}
        <p className="text-center text-xs text-muted-foreground">
          Made with ❤️ for math enthusiasts
        </p>
      </div>
    </div>
  );
}
