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
  appType: 'customer',
  appName: 'EntLogix Express',
  tagline: 'Global Freight, Parcel & GST Clarity',
  badgeText: 'CUSTOMER EDITION',
  scheme: 'logistics-customer',
  bundleId: 'io.enterpriselogistics.customer',
  version: '1.0.0',
  defaultEmail: 'customer@logistics.io',
  defaultRole: 'CUSTOMER',
  demoLabel: 'Shipper',
  defaultApiUrl: 'http://10.214.117.42:5001/api/v1',
  light: {
    primary: '#0B132B',      // Deep Midnight Sapphire
    primaryDark: '#050916',
    accent: '#2563EB',       // Electric Cobalt Blue
    accentText: '#FFFFFF',
    background: '#F5F7FB',   // Crisp Alabaster Canvas
    surface: '#FFFFFF',
    surfaceAlt: '#ECF1F8',
    text: '#0B132B',
    textSecondary: '#64748B',
    border: '#E2E8F0',
    success: '#10B981',
    warning: '#F59E0B',
    error: '#EF4444',
    info: '#06B6D4',
  },
  dark: {
    primary: '#3B82F6',
    primaryDark: '#2563EB',
    accent: '#06B6D4',
    accentText: '#06202B',
    background: '#070B14',
    surface: '#0F172A',
    surfaceAlt: '#1E293B',
    text: '#F8FAFC',
    textSecondary: '#94A3B8',
    border: 'rgba(148,163,184,0.16)',
    success: '#34D399',
    warning: '#FBBF24',
    error: '#F87171',
    info: '#22D3EE',
  },
  welcomeSlides: [
    {
      icon: 'cube-outline',
      badge: 'SMART PARCEL & PACKAGING',
      title: 'Ship Smarter, Pack Better',
      subtitle: 'Pick certified boxes, crates, or cold-chain thermal liners with instant volumetric weight & regional quotes.',
    },
    {
      icon: 'receipt-outline',
      badge: 'TRANSPARENT GST & POLICY',
      title: 'Exact Tax by Country & State',
      subtitle: 'Real-time CGST+SGST, IGST, VAT, or Sales Tax synced directly from our admin regional policy engine.',
    },
    {
      icon: 'flash-outline',
      badge: 'PREMIUM END-TO-END FLOW',
      title: 'Pay, Track, Reorder & Ask AI',
      subtitle: 'Social sign-in, instant checkout, live Firebase push alerts, one-tap reorder, and your 24/7 AI concierge.',
    },
  ],
  kycDocTypes: [
    { code: 'GST_CERTIFICATE', label: 'GST Certificate' },
    { code: 'TAX_ID_PAN', label: 'PAN / Tax ID' },
    { code: 'PASSPORT_ID', label: 'Passport / National ID' },
    { code: 'BUSINESS_REGISTRATION', label: 'Business Registration' },
  ],
};
