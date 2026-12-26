import { LANGUAGE_NAMES, LANGUAGES, type Language } from '../i18n.ts';

interface LanguageSwitchProps {
  readonly language: Language;
  readonly label: string;
  readonly onChange: (language: Language) => void;
}

export function LanguageSwitch({ language, label, onChange }: LanguageSwitchProps) {
  return (
    <nav aria-label={label} className="flex gap-4">
      {LANGUAGES.map((option) => (
        <button
          key={option}
          type="button"
          lang={option}
          aria-current={option === language || undefined}
          className="min-h-11 text-sm text-paper/75 decoration-1 underline-offset-8 hover:text-paper aria-[current]:text-paper aria-[current]:underline"
          onClick={() => onChange(option)}
        >
          {LANGUAGE_NAMES[option]}
        </button>
      ))}
    </nav>
  );
}
