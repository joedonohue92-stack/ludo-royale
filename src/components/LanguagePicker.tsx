import { Globe } from 'lucide-react';
import { LANGUAGES, useI18n, type Lang } from '../i18n';

/** Small language menu. The choice applies to this device and is saved locally. */
export function LanguagePicker({ compact = false }: { compact?: boolean }) {
  const { lang, t, setLang } = useI18n();
  return (
    <label className={`lang-picker${compact ? ' lang-picker-compact' : ''}`}>
      <Globe size={15} aria-hidden="true" />
      <select
        className="lang-select"
        value={lang}
        aria-label={t('Language')}
        onChange={(event) => setLang(event.target.value as Lang)}
      >
        {LANGUAGES.map((option) => (
          <option key={option.code} value={option.code} lang={option.htmlLang}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}
