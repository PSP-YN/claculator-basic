import { create } from 'zustand';
import { persist } from 'zustand/middleware';

interface ThemeState {
  theme: 'light' | 'dark' | 'system';
  currentTheme: 'default' | 'blue' | 'purple' | 'green' | 'orange' | 'pink';
  accentColor: string;
  setTheme: (theme: 'light' | 'dark' | 'system') => void;
  setCurrentTheme: (theme: 'default' | 'blue' | 'purple' | 'green' | 'orange' | 'pink') => void;
  setAccentColor: (color: string) => void;
}

export const useThemeStore = create<ThemeState>()(
  persist(
    (set) => ({
      theme: 'system',
      currentTheme: 'default',
      accentColor: '#3b82f6',
      setTheme: (theme) => set({ theme }),
      setCurrentTheme: (currentTheme) => set({ currentTheme }),
      setAccentColor: (accentColor) => set({ accentColor }),
    }),
    {
      name: 'omniclalc-theme',
    }
  )
);
