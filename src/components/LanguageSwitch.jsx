import { languages, useLanguage } from '../i18n/LanguageProvider';
import './LanguageSwitch.scss';

export default function LanguageSwitch() {
  const { language, pending, error, selectLanguage, t } = useLanguage();
  return (
    <div className="language-switch">
      <select
        aria-label={t('Language')}
        title={t('Language')}
        value={language}
        disabled={pending || !selectLanguage}
        onChange={(event) => selectLanguage(event.target.value)}
      >
        {Object.entries(languages).map(([code, label]) => (
          <option key={code} value={code} lang={code}>{label}</option>
        ))}
      </select>
      {error && <span role="status">{t('Could not save the language. Try again.')}</span>}
    </div>
  );
}
