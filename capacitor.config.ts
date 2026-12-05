import type { CapacitorConfig } from '@capacitor/cli';

/**
 * The iPhone/iPad and Android apps: the same React app as the website, inside a native shell.
 * Build with `npm run app:sync`, then open ios/ in Xcode or android/ in Android Studio.
 * The app id must match what you register in App Store Connect and Google Play; change it
 * here (and in ios/ and android/) before the first upload if you want a different one.
 */
const config: CapacitorConfig = {
  appId: 'com.montymaths.app',
  appName: 'Monty',
  webDir: 'dist',
  backgroundColor: '#fff8ec',
  android: { allowMixedContent: false },
  ios: { contentInset: 'never' },
  plugins: {
    SplashScreen: { launchShowDuration: 800, backgroundColor: '#fff8ec', showSpinner: false },
    StatusBar: { style: 'LIGHT', backgroundColor: '#fff8ec', overlaysWebView: false },
  },
};

export default config;
