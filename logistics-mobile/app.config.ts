import { ExpoConfig, ConfigContext } from 'expo/config';
import fs from 'fs';
import path from 'path';

interface TenantJson {
  id: string;
  appName: string;
  slug: string;
  bundleId: string;
  androidPackage: string;
  apiBaseUrl: string;
  light: {
    primary: string;
    background: string;
  };
}

function loadTenant(): TenantJson {
  const tenantId = process.env.TENANT_ID || process.env.EXPO_PUBLIC_TENANT_ID || 'enterprise';
  const tenantPath = path.resolve(__dirname, 'tenants', `${tenantId}.json`);
  const fallbackPath = path.resolve(__dirname, 'tenants', 'enterprise.json');
  const file = fs.existsSync(tenantPath) ? tenantPath : fallbackPath;
  return JSON.parse(fs.readFileSync(file, 'utf8'));
}

export default ({ config }: ConfigContext): ExpoConfig => {
  const tenant = loadTenant();
  const appName = process.env.APP_NAME || tenant.appName;
  const slug = process.env.APP_SLUG || tenant.slug;
  const apiUrl = process.env.EXPO_PUBLIC_API_URL || tenant.apiBaseUrl;

  return {
    ...config,
    name: appName,
    slug,
    version: '1.0.0',
    orientation: 'portrait',
    userInterfaceStyle: 'automatic',
    scheme: slug.replace(/[^a-z0-9]/gi, ''),
    newArchEnabled: false,
    splash: {
      backgroundColor: tenant.light.primary,
      resizeMode: 'contain',
    },
    ios: {
      supportsTablet: true,
      bundleIdentifier: process.env.IOS_BUNDLE_ID || tenant.bundleId,
    },
    android: {
      package: process.env.ANDROID_PACKAGE || tenant.androidPackage,
      adaptiveIcon: {
        backgroundColor: tenant.light.primary,
      },
    },
    web: {
      bundler: 'metro',
      name: appName,
    },
    extra: {
      tenantId: tenant.id,
      apiBaseUrl: apiUrl,
      whiteLabel: true,
    },
  };
};
