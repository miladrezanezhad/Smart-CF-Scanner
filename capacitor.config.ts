import type { CapacitorConfig } from '@capacitor/cli';

const config: CapacitorConfig = {
  appId: 'com.miladvf.cfsmartscanner',
  appName: 'CF Smart IP Scanner',
  webDir: 'dist',
  server: {
    androidScheme: 'https'
  }
};

export default config;
