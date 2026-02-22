import * as dotenv from 'dotenv';

// Load environment variables from .env file
dotenv.config();

export default {
  expo: {
    name: 'Famistry',
    slug: 'famistry-mobile',
    version: '1.0.0',
    scheme: 'famistry',
    assetBundlePatterns: ['**/*'],
    ios: {
      supportsTabletMode: true,
      bundleIdentifier: 'com.famistry.mobile',
      scheme: 'famistry',
    },
    android: {
      package: 'com.famistry.mobile',
      scheme: 'famistry',
    },
    web: {
      favicon: './assets/favicon.png',
    },
    plugins: ['expo-secure-store'],
    extra: {
      baseApiUrl: process.env.BASE_API_URL || 'http://localhost:8080',
      googleClientId: process.env.GOOGLE_CLIENT_ID || '',
      googleScopes: process.env.GOOGLE_SCOPES || 'profile,email',
    },
  },
};
