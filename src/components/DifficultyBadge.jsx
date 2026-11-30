import { useLanguage } from '../i18n/LanguageProvider';
import './DifficultyBadge.scss';

export default function DifficultyBadge({ level }) {
  const { t } = useLanguage();
  return <span className={`badge badge--${level.toLowerCase()}`}>{t(level)}</span>;
}
