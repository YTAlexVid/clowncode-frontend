import LanguageSwitch from './LanguageSwitch';
import { useLanguage } from '../i18n/LanguageProvider';
import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { clearToken, getRole } from '../api/auth';
import { API_URL, checkHealth, getCurrentUser } from '../api/client';
import './Header.scss';

export function Logo({ large = false }) {
  const { t } = useLanguage();
  return (
    <div className={`logo${large ? ' logo--large' : ''}`}>
      <span className="logo__icon">{'</>'}</span>
      <div className="logo__text">
        <strong>ClownCode</strong>
        <small>{t('Practice Algorithms')}</small>
      </div>
    </div>
  );
}

// Индикатор связи с сервером: помогает видеть, что клиент работает с backend на другой машине
function ServerStatus() {
  const { t } = useLanguage();
  const [state, setState] = useState('checking'); // checking | mock | online | offline

  useEffect(() => {
    let alive = true;
    checkHealth()
      .then((r) => alive && setState(r.mock ? 'mock' : 'online'))
      .catch(() => alive && setState('offline'));
    return () => {
      alive = false;
    };
  }, []);

  const labels = { checking: 'Checking…', mock: 'Mock mode', online: 'API online', offline: 'API offline' };
  return (
    <span className={`header__status header__status--${state}`} title={API_URL}>
      {t(labels[state])}
    </span>
  );
}

export default function Header() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [user, setUser] = useState(null);

  useEffect(() => {
    let alive = true;
    getCurrentUser()
      .then((u) => alive && setUser(u))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const signOut = () => {
    clearToken();
    navigate('/');
  };

  const initials = (user?.username || 'DC').slice(0, 2).toUpperCase();

  return (
    <header className="header">
      <Link to="/tasks" className="header__logo">
        <Logo />
      </Link>
      <div className="header__actions">
        {user && user.email_verified === false && <Link to="/profile" className="header__link">{t('Verify email')}</Link>}
        <Link to="/profile" className="header__link">{t('Profile')}</Link>
        {getRole() === 'admin' && <Link to="/tasks/new" className="header__link">{t('Admin')}</Link>}
        <Link to="/chat" className="header__link">
          {t('Chat')}
        </Link>
        <Link to="/messages" className="header__link">{t('Messages')}</Link>
        <ServerStatus />
        <LanguageSwitch />
        <button type="button" className="header__signout" onClick={signOut}>
          {t('Sign out')}
        </button>
        <span className="header__avatar" title={user?.email || ''}>{user?.avatar_url ? <img src={user.avatar_url} alt="" width="32" height="32" style={{ objectFit: 'cover', borderRadius: '50%' }} /> : initials}</span>
      </div>
    </header>
  );
}
