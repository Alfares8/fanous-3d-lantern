import { LANGUAGE_IDS, LANGUAGES, type Language } from '../i18n/index.ts';

interface LanguageSwitchProps {
  readonly language: Language;
  readonly label: string;
  readonly onChange: (language: Language) => void;
}

/** A native select: it stays small however many languages are added, and phones show their own picker. */
export function LanguageSwitch({ language, label, onChange }: LanguageSwitchProps) {
  return (
    <select
      aria-label={label}
      value={language}
      className="min-h-11 cursor-pointer border-b border-paper/60 bg-transparent text-paper hover:border-paper"
      onChange={(event) => onChange(event.target.value as Language)}
    >
      {LANGUAGE_IDS.map((id) => (
        <option key={id} value={id} lang={id} className="bg-paper text-ink">
          {LANGUAGES[id].name}
        </option>
      ))}
    </select>
  );
}
