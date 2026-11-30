import LanguageSwitch from '../components/LanguageSwitch';
import { useLanguage } from '../i18n/LanguageProvider';
import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { resendVerification, verifyEmail } from '../api/client';
import { Logo } from '../components/Header';
import './VerifyEmailPage.scss';

const pendingVerifications = new Map();
function verifyOnce(token) {
  if (!pendingVerifications.has(token)) pendingVerifications.set(token, verifyEmail(token));
  return pendingVerifications.get(token);
}

export default function VerifyEmailPage() {
  const { t } = useLanguage();
  const [params] = useSearchParams();
  const [message, setMessage] = useState('Verifying your email…');
  const [email, setEmail] = useState('');
  const [notice, setNotice] = useState('');
  const token = params.get('token');
  useEffect(() => {
    if (!token) { setMessage('Your email address is not verified yet.'); return; }
    let active = true;
    verifyOnce(token).then(() => active && setMessage('Your email is verified.'))
      .catch(() => active && setMessage('This verification link is invalid or expired.'));
    return () => { active = false; };
  }, [token]);
  const resend = async (event) => {
    event.preventDefault();
    try { await resendVerification(email); setNotice('If confirmation is needed, a verification email has been sent.'); }
    catch (error) { setNotice(error.message); }
  };
  return <div className="verify-page">
    <header className="verify-page__header"><Link to="/"><Logo /></Link><LanguageSwitch /></header>
    <main className="verify-page__content">
      <h1>{t('Verify your email')}</h1><p className="verify-page__subtitle">{t('Open the confirmation link sent to your email address.')}</p>
      <p className="verify-page__banner" role="status">{t(message)}</p>
      <section className="verify-page__card"><h2>{t('Check your inbox')}</h2>
        <form onSubmit={resend}><label htmlFor="verify-email-address">{t('Email address')}</label>
          <input id="verify-email-address" type="email" required value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@example.com" />
          <button className="btn btn--primary" type="submit">{t('Resend email')}</button>
        </form>
        {notice && <p role="status">{t(notice)}</p>}
        <p className="verify-page__hint">{t('The confirmation link expires after 24 hours.')}</p>
        <Link to="/">{t('Back to sign in')}</Link>
      </section>
    </main>
  </div>;
}
