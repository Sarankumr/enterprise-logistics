export interface ThemeColors {
  primary: string;
  primaryLight: string;
  primaryDark: string;
  accent: string;
  accentText: string;
  background: string;
  surface: string;
  surfaceAlt: string;
  text: string;
  textSecondary: string;
  border: string;
  success: string;
  warning: string;
  error: string;
  info: string;
}

export interface FeatureFlags {
  vendorPortal: boolean;
  subscriptions: boolean;
  fleetTelematics: boolean;
  multiModalBooking: boolean;
  documentVault: boolean;
  billing: boolean;
  adminReview: boolean;
  liveTracking: boolean;
  allowTenantSwitch: boolean;
}

export interface BrandConfig {
  id: string;
  appName: string;
  shortName: string;
  slug: string;
  tagline: string;
  companyName: string;
  supportEmail: string;
  supportPhone: string;
  website: string;
  logoInitials: string;
  logoIcon: string;
  bundleId: string;
  androidPackage: string;
  apiBaseUrl: string;
  currency: string;
  defaultLocale: string;
  features: FeatureFlags;
  light: ThemeColors;
  dark: ThemeColors;
}

export type ThemeMode = 'light' | 'dark';
