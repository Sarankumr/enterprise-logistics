'use client';

import { useCallback, useMemo } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { RootState } from '../store';
import { setLanguage as setLanguageAction } from '../store/slices/uiSlice';
import {
  Language,
  SUPPORTED_LANGUAGES,
  DEFAULT_LANGUAGE,
  getTranslation,
} from './translations';

export function useTranslation() {
  const dispatch = useDispatch();
  const currentLang = useSelector((state: RootState) => state.ui?.language) || DEFAULT_LANGUAGE;

  const currentOption = useMemo(
    () => SUPPORTED_LANGUAGES.find((l) => l.code === currentLang) || SUPPORTED_LANGUAGES[0],
    [currentLang]
  );

  const t = useCallback(
    (key: string, params?: Record<string, string | number>) => {
      return getTranslation(currentLang, key, params);
    },
    [currentLang]
  );

  const changeLanguage = useCallback(
    (lang: Language) => {
      dispatch(setLanguageAction(lang));
    },
    [dispatch]
  );

  return {
    t,
    language: currentLang,
    changeLanguage,
    setLanguage: changeLanguage,
    languages: SUPPORTED_LANGUAGES,
    currentOption,
    dir: currentOption.dir,
    isRtl: currentOption.dir === 'rtl',
  };
}

export default useTranslation;
