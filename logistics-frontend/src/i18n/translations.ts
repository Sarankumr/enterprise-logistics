import en from '../locales/en.json';
import es from '../locales/es.json';
import fr from '../locales/fr.json';
import de from '../locales/de.json';
import zh from '../locales/zh.json';
import ar from '../locales/ar.json';

export type Language = 'en' | 'es' | 'fr' | 'de' | 'zh' | 'ar';

export interface LanguageOption {
  code: Language;
  name: string;
  nativeName: string;
  flag: string;
  dir: 'ltr' | 'rtl';
}

export const SUPPORTED_LANGUAGES: LanguageOption[] = [
  { code: 'en', name: 'English', nativeName: 'English', flag: '🇺🇸', dir: 'ltr' },
  { code: 'es', name: 'Spanish', nativeName: 'Español', flag: '🇪🇸', dir: 'ltr' },
  { code: 'fr', name: 'French', nativeName: 'Français', flag: '🇫🇷', dir: 'ltr' },
  { code: 'de', name: 'German', nativeName: 'Deutsch', flag: '🇩🇪', dir: 'ltr' },
  { code: 'zh', name: 'Chinese', nativeName: '中文', flag: '🇨🇳', dir: 'ltr' },
  { code: 'ar', name: 'Arabic', nativeName: 'العربية', flag: '🇸🇦', dir: 'rtl' },
];

export const DEFAULT_LANGUAGE: Language = 'en';

export const translations: Record<Language, any> = {
  en,
  es,
  fr,
  de,
  zh,
  ar,
};

/**
 * Resolve a nested translation key using dot notation (e.g. 'auth.loginTitle')
 */
export function getTranslation(
  lang: Language,
  path: string,
  params?: Record<string, string | number>
): string {
  const keys = path.split('.');

  // Try resolving in selected language
  let result: any = translations[lang];
  for (const key of keys) {
    if (result && typeof result === 'object' && key in result) {
      result = result[key];
    } else {
      result = undefined;
      break;
    }
  }

  // Fallback to English if not found
  if (result === undefined && lang !== DEFAULT_LANGUAGE) {
    let fallback: any = translations[DEFAULT_LANGUAGE];
    for (const key of keys) {
      if (fallback && typeof fallback === 'object' && key in fallback) {
        fallback = fallback[key];
      } else {
        fallback = undefined;
        break;
      }
    }
    result = fallback;
  }

  // If still missing, return the key path itself
  if (result === undefined || typeof result !== 'string') {
    return path;
  }

  // Handle variable substitutions like {name}
  if (params) {
    return Object.entries(params).reduce(
      (acc, [key, val]) => acc.replace(new RegExp(`\\{${key}\\}`, 'g'), String(val)),
      result
    );
  }

  return result;
}

export default translations;

