import { create } from 'zustand';
import { Haptics, ImpactStyle, NotificationType } from '@capacitor/haptics';
import { Keyboard } from '@capacitor/keyboard';
import { StatusBar, Style } from '@capacitor/status-bar';
import { SplashScreen } from '@capacitor/splash-screen';
import { Device } from '@capacitor/device';
import { Preferences } from '@capacitor/preferences';

interface MobileState {
  isNative: boolean;
  platform: 'web' | 'ios' | 'android';
  isKeyboardVisible: boolean;
  keyboardHeight: number;
  hapticsEnabled: boolean;
  initMobile: () => Promise<void>;
  vibrate: (type?: 'light' | 'medium' | 'heavy' | 'success' | 'warning' | 'error') => Promise<void>;
  hideKeyboard: () => Promise<void>;
  showKeyboard: () => Promise<void>;
  setStatusBar: (style: 'light' | 'dark') => Promise<void>;
  hideSplash: () => Promise<void>;
  toggleHaptics: () => void;
}

const isCapacitorAvailable = () => {
  return typeof (window as any).Capacitor !== 'undefined';
};

export const useMobileStore = create<MobileState>((set, get) => ({
  isNative: false,
  platform: 'web',
  isKeyboardVisible: false,
  keyboardHeight: 0,
  hapticsEnabled: true,

  initMobile: async () => {
    const native = isCapacitorAvailable();
    set({ isNative: native });

    if (native) {
      try {
        const info = await Device.getInfo();
        set({ platform: info.platform as 'ios' | 'android' | 'web' });

        // Set up keyboard listeners
        Keyboard.addListener('keyboardWillShow', (info) => {
          set({ isKeyboardVisible: true, keyboardHeight: info.keyboardHeight });
        });

        Keyboard.addListener('keyboardWillHide', () => {
          set({ isKeyboardVisible: false, keyboardHeight: 0 });
        });

        // Load preferences
        const { value: hapticsPref } = await Preferences.get({ key: 'hapticsEnabled' });
        if (hapticsPref !== null) {
          set({ hapticsEnabled: hapticsPref === 'true' });
        }

        // Hide splash screen after initialization
        setTimeout(() => {
          SplashScreen.hide();
        }, 1500);

      } catch (error) {
        console.error('Mobile initialization error:', error);
      }
    }
  },

  vibrate: async (type = 'light') => {
    const { hapticsEnabled, isNative } = get();
    if (!hapticsEnabled) return;

    if (isNative) {
      try {
        switch (type) {
          case 'light':
            await Haptics.impact({ style: ImpactStyle.Light });
            break;
          case 'medium':
            await Haptics.impact({ style: ImpactStyle.Medium });
            break;
          case 'heavy':
            await Haptics.impact({ style: ImpactStyle.Heavy });
            break;
          case 'success':
            await Haptics.notification({ type: NotificationType.Success });
            break;
          case 'warning':
            await Haptics.notification({ type: NotificationType.Warning });
            break;
          case 'error':
            await Haptics.notification({ type: NotificationType.Error });
            break;
        }
      } catch (error) {
        // Fallback to web vibration API
        if (navigator.vibrate) {
          navigator.vibrate(type === 'error' ? [100, 50, 100] : 50);
        }
      }
    } else {
      // Web fallback
      if (navigator.vibrate) {
        navigator.vibrate(type === 'error' ? [100, 50, 100] : 50);
      }
    }
  },

  hideKeyboard: async () => {
    if (get().isNative) {
      await Keyboard.hide();
    }
  },

  showKeyboard: async () => {
    if (get().isNative) {
      await Keyboard.show();
    }
  },

  setStatusBar: async (style) => {
    if (get().isNative) {
      await StatusBar.setStyle({ 
        style: style === 'dark' ? Style.Dark : Style.Light 
      });
    }
  },

  hideSplash: async () => {
    if (get().isNative) {
      await SplashScreen.hide();
    }
  },

  toggleHaptics: () => {
    const { hapticsEnabled } = get();
    const newValue = !hapticsEnabled;
    set({ hapticsEnabled: newValue });
    
    if (get().isNative) {
      Preferences.set({ key: 'hapticsEnabled', value: String(newValue) });
    }
  },
}));
