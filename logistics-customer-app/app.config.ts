import { ExpoConfig, ConfigContext } from 'expo/config';
import fs from 'fs';
import path from 'path';

const hasAndroidGoogleServices = fs.existsSync(path.resolve(__dirname, 'google-services.json'));
const hasIosGoogleServices = fs.existsSync(path.resolve(__dirname, 'GoogleService-Info.plist'));

export default ({ config }: ConfigContext): ExpoConfig => ({
  ...config,
  name: 'EntLogix Customer',
  slug: 'enterprise-logistics-customer',
  version: '1.0.0',
  orientation: 'portrait',
  userInterfaceStyle: 'automatic',
  scheme: 'logistics-customer',
  icon: './assets/icon.png',
  ios: {
    supportsTablet: true,
    bundleIdentifier: 'io.enterpriselogistics.customer',
    ...(hasIosGoogleServices ? { googleServicesFile: './GoogleService-Info.plist' } : {}),
  },
  android: {
    package: 'io.enterpriselogistics.customer',
    adaptiveIcon: {
      foregroundImage: './assets/adaptive-icon.png',
      backgroundColor: '#1E2238',
    },
    ...(hasAndroidGoogleServices ? { googleServicesFile: './google-services.json' } : {}),
  },
  plugins: [
    'expo-asset',
    'expo-font',
    [
      'expo-splash-screen',
      {
        image: './assets/splash-icon.png',
        imageWidth: 200,
        resizeMode: 'contain',
        backgroundColor: '#1E2238',
        dark: {
          image: './assets/splash-icon.png',
          backgroundColor: '#0D0F1D',
        },
      },
    ],
    [
      'expo-notifications',
      {
        color: '#84CC16',
        defaultChannel: 'orders',
      },
    ],
  ],
  extra: {
    appType: 'customer',
    apiBaseUrl: process.env.EXPO_PUBLIC_API_URL || 'http://10.214.117.42:5001/api/v1',
    appVersion: '1.0.0',
    deepLinkPrefix: 'logistics-customer://',
  },
});
