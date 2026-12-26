import { ar } from './ar.ts';
import { de } from './de.ts';
import { en } from './en.ts';
import { es } from './es.ts';
import { fa } from './fa.ts';
import { fr } from './fr.ts';
import { it } from './it.ts';
import { nl } from './nl.ts';
import { pl } from './pl.ts';
import { ru } from './ru.ts';
import { tr } from './tr.ts';
import { uk } from './uk.ts';
import type { Texts } from './texts.ts';

export type { Texts };

interface LanguageEntry {
  readonly name: string;
  readonly direction: 'ltr' | 'rtl';
  /** For numbers and prices. Latin digits everywhere, so prices read the same in every language. */
  readonly locale: string;
  readonly texts: Texts;
}

/** To add a language: copy en.ts, translate it and add one line here. */
export const LANGUAGES = {
  ar: { name: 'العربية', direction: 'rtl', locale: 'ar-u-nu-latn', texts: ar },
  en: { name: 'English', direction: 'ltr', locale: 'en-GB', texts: en },
  de: { name: 'Deutsch', direction: 'ltr', locale: 'de-DE', texts: de },
  es: { name: 'Español', direction: 'ltr', locale: 'es-ES', texts: es },
  fr: { name: 'Français', direction: 'ltr', locale: 'fr-FR', texts: fr },
  it: { name: 'Italiano', direction: 'ltr', locale: 'it-IT', texts: it },
  nl: { name: 'Nederlands', direction: 'ltr', locale: 'nl-NL', texts: nl },
  pl: { name: 'Polski', direction: 'ltr', locale: 'pl-PL', texts: pl },
  tr: { name: 'Türkçe', direction: 'ltr', locale: 'tr-TR', texts: tr },
  ru: { name: 'Русский', direction: 'ltr', locale: 'ru-RU', texts: ru },
  uk: { name: 'Українська', direction: 'ltr', locale: 'uk-UA', texts: uk },
  fa: { name: 'فارسی', direction: 'rtl', locale: 'fa-u-nu-latn', texts: fa },
} as const satisfies Record<string, LanguageEntry>;

export type Language = keyof typeof LANGUAGES;
export const LANGUAGE_IDS = Object.keys(LANGUAGES) as Language[];
export const DEFAULT_LANGUAGE: Language = 'ar';

export const formatPrice = (cents: number, language: Language): string =>
  new Intl.NumberFormat(LANGUAGES[language].locale, { style: 'currency', currency: 'EUR', currencyDisplay: 'narrowSymbol', maximumFractionDigits: 0 }).format(cents / 100);

export const formatNumber = (value: number, language: Language): string =>
  new Intl.NumberFormat(LANGUAGES[language].locale, { maximumFractionDigits: 1 }).format(value);
