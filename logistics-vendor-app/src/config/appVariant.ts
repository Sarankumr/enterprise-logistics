export interface AppVariantConfig {
  appType: 'customer' | 'vendor';
  appName: string;
  tagline: string;
  badgeText: string;
  scheme: string;
  bundleId: string;
  version: string;
  defaultEmail: string;
  defaultRole: 'CUSTOMER' | 'VENDOR';
  demoLabel: string;
  defaultApiUrl: string;
  light: {
    primary: string;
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
  };
  dark: {
    primary: string;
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
  };
  welcomeSlides: { icon: string; title: string; subtitle: string; badge: string }[];
  kycDocTypes: { code: string; label: string }[];
}

export const APP_VARIANT: AppVariantConfig = {
  appType: 'vendor',
  appName: 'EntLogix Carrier',
  tagline: 'Fleet Dispatch, Payouts & GST Control',
  badgeText: 'VENDOR PORTAL',
  scheme: 'logistics-vendor',
  bundleId: 'io.enterpriselogistics.vendor',
  version: '1.0.0',
  defaultEmail: 'vendor@logistics.io',
  defaultRole: 'VENDOR',
  demoLabel: 'Carrier',
  defaultApiUrl: 'http://10.214.117.42:5001/api/v1',
  light: {
    primary: '#0F172A',      // Crisp Executive Slate Obsidian
    primaryDark: '#020617',
    accent: '#10B981',       // Modern Emerald Action / Growth
    accentText: '#FFFFFF',
    background: '#F4F6F9',   // Clean Cool Canvas
    surface: '#FFFFFF',
    surfaceAlt: '#EEF2F6',
    text: '#0F172A',
    textSecondary: '#64748B',
    border: '#E2E8F0',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#0EA5E9',
  },
  dark: {
    primary: '#10B981',
    primaryDark: '#059669',
    accent: '#34D399',
    accentText: '#052E16',
    background: '#090E1A',   // Deep Midnight Canvas
    surface: '#111827',
    surfaceAlt: '#1E293B',
    text: '#F8FAFC',
    textSecondary: '#94A3B8',
    border: 'rgba(148,163,184,0.16)',
    success: '#34D399',
    warning: '#FBBF24',
    error: '#F87171',
    info: '#38BDF8',
  },
  welcomeSlides: [
    {
      icon: 'analytics-outline',
      badge: 'MONETARY COMMAND',
      title: 'Earnings, GST & Payouts',
      subtitle: 'Track gross revenue, platform fees, TDS, CGST/SGST/IGST splits, and request bank settlements right from your phone.',
    },
    {
      icon: 'navigate-outline',
      badge: 'LIVE DISPATCH',
      title: 'One-Tap Status Control',
      subtitle: 'Accept assigned freight loads, manage packaging & pickup milestones, and trigger instant customer alerts.',
    },
    {
      icon: 'shield-checkmark-outline',
      badge: 'COMPLIANCE & PERMISSIONS',
      title: 'Verified Carrier Operations',
      subtitle: 'Digital KYC, runtime GPS/notification/camera permissions, and regional policies synced from backend admin.',
    },
  ],
  kycDocTypes: [
    { code: 'BUSINESS_REGISTRATION', label: 'Business Registration' },
    { code: 'GST_CERTIFICATE', label: 'GST Certificate' },
    { code: 'OPERATING_LICENSE', label: 'Operating License' },
    { code: 'BANK_PROOF', label: 'Bank Account Proof' },
  ],
};
