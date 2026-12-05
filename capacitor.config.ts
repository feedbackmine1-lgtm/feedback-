import { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.feedback.app',
  appName: 'Feedback',
  webDir: 'dist',
  server: {
    androidScheme: 'https',
    cleartext: false,
    url: 'https://ais-dev-3lspj7rwy33jvsx5af6e4m-95664239231.europe-west1.run.app'
  },
  android: {
    allowMixedContent: false,
  }
};

export default config;
