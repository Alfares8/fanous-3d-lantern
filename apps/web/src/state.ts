import { configSchema, DEFAULT_CONFIG, type LanternConfig } from '@fanous/core';
import { useCallback, useEffect, useState } from 'react';
import { directionOf, LANGUAGES, TEXTS, type Language } from './i18n.ts';

/** The address bar is the only storage: copying the link copies the design. */
function readAddress(): { config: LanternConfig; language: Language } {
  const query = new URLSearchParams(location.search);
  const candidate = {
    sides: Number(query.get('sides') ?? DEFAULT_CONFIG.sides),
    pattern: query.get('pattern') ?? DEFAULT_CONFIG.pattern,
    metal: query.get('metal') ?? DEFAULT_CONFIG.metal,
    glass: query.get('glass') ?? DEFAULT_CONFIG.glass,
    size: query.get('size') ?? DEFAULT_CONFIG.size,
  };
  const parsed = configSchema.safeParse(candidate);
  const wanted = query.get('lang');
  return {
    config: parsed.success ? parsed.data : DEFAULT_CONFIG,
    language: LANGUAGES.find((language) => language === wanted) ?? 'ar',
  };
}

export function useLantern() {
  const [{ config, language }, setState] = useState(readAddress);

  useEffect(() => {
    const query = new URLSearchParams({ ...config, sides: String(config.sides), lang: language });
    history.replaceState(null, '', `?${query}`);
  }, [config, language]);

  useEffect(() => {
    document.documentElement.lang = language;
    document.documentElement.dir = directionOf(language);
    document.title = `${TEXTS[language].brand} | ${TEXTS[language].intro}`;
  }, [language]);

  const change = useCallback(
    <K extends keyof LanternConfig>(key: K, value: LanternConfig[K]) =>
      setState((state) => ({ ...state, config: { ...state.config, [key]: value } })),
    [],
  );
  const setLanguage = useCallback((next: Language) => setState((state) => ({ ...state, language: next })), []);

  return { config, language, texts: TEXTS[language], change, setLanguage };
}
