import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.omniclalc.app',
  appName: 'OmniClalc',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
  },
  plugins: {
    SplashScreen: {
      launchShowDuration: 2000,
      launchAutoHide: true,
      backgroundColor: '#000000',
      androidSplashResourceName: 'splash',
      androidScaleType: 'CENTER_CROP',
      showSpinner: true,
      androidSpinnerStyle: 'large',
      iosSpinnerStyle: 'small',
      spinnerColor: '#999999',
      splashFullScreen: true,
      splashImmersive: true,
      layoutName: 'launch_screen',
      useDialog: true,
    },
    StatusBar: {
      style: 'DARK',
      backgroundColor: '#000000',
    },
    Keyboard: {
      resize: 'body',
      style: 'DARK',
    },
  },
  ...(process.env.ANDROID_KEYSTORE_PATH && {
    android: {
      buildOptions: {
        keystorePath: process.env.ANDROID_KEYSTORE_PATH,
        keystoreAlias: process.env.ANDROID_KEYSTORE_ALIAS || 'omniclalc',
        keystorePassword: process.env.ANDROID_KEYSTORE_PASSWORD,
        keystoreAliasPassword: process.env.ANDROID_KEYSTORE_ALIAS_PASSWORD,
      },
    },
  }),
  ios: {
    contentInset: 'always',
  },
};

export default config;
