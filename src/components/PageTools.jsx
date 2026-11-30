import { Link } from 'react-router-dom';
import { useLanguage } from '../i18n/LanguageProvider';
import LanguageSwitch from './LanguageSwitch';
import './PageTools.scss';

export default function PageTools() {
  const { t } = useLanguage();
  return (
    <div className="page-tools">
      <Link className="header__link" to="/search">{t('Find tasks')}</Link>
      <LanguageSwitch />
    </div>
  );
}
