import LanguageSwitch from '../components/LanguageSwitch';
import { useLanguage } from '../i18n/LanguageProvider';
import { useState } from 'react';
import { Link, useNavigate, useSearchParams } from 'react-router-dom';
import { login, MOCK_AUTH, resendVerification } from '../api/client';
import { saveToken } from '../api/auth';
import Alert from '../components/Alert';
import FormField from '../components/FormField';
import { Logo } from '../components/Header';
import './LoginPage.scss';

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function validate({ email, password }) {
  const errors = {};
  if (!EMAIL_RE.test(email)) errors.email = 'Enter a valid email address';
  if (password.length < 8) errors.password = 'Password must be at least 8 characters';
  return errors;
}

export default function LoginPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [form, setForm] = useState({ email: '', password: '' });
  const [errors, setErrors] = useState({});
  const [apiError, setApiError] = useState(
    searchParams.get('expired') ? 'Your session has expired. Please sign in again.' : ''
  );
  const [showPassword, setShowPassword] = useState(false);
  const [remember, setRemember] = useState(true);
  const [loading, setLoading] = useState(false);
  const [notice, setNotice] = useState('');

  const onChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
    setErrors({ ...errors, [e.target.name]: undefined });
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setApiError('');
    const found = validate(form);
    setErrors(found);
    if (Object.keys(found).length > 0) return;

    setLoading(true);
    try {
      const data = await login(form.email, form.password);
      saveToken(data.access_token, remember);
      navigate('/tasks');
    } catch (err) {
      setApiError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="login">
      <form className="login__card" onSubmit={onSubmit} noValidate>
        <LanguageSwitch />
        <Logo large />
        <div className="login__intro">
          <h1>{t('Welcome Back!')}</h1>
          <p>{t('Log in to continue solving the problems')}</p>
        </div>

        {apiError && <Alert onClose={() => setApiError('')}>{t(apiError)}</Alert>}
        {notice && <p role="status">{t(notice)}</p>}
        {apiError === 'Email not verified' && <button type="button" onClick={async () => {
          try { await resendVerification(form.email); setNotice('If confirmation is needed, a verification email has been sent.'); }
          catch (error) { setApiError(error.message); }
        }}>{t('Resend verification email')}</button>}

        <FormField
          id="email"
          name="email"
          type="email"
          label={t('Email')}
          placeholder="name@example.com"
          value={form.email}
          onChange={onChange}
          error={errors.email && t(errors.email)}
        />
        <FormField
          id="password"
          name="password"
          type={showPassword ? 'text' : 'password'}
          label={t('Password')}
          placeholder="••••••••"
          value={form.password}
          onChange={onChange}
          error={errors.password && t(errors.password)}
          rightSlot={
            <button
              type="button"
              className="login__eye"
              onClick={() => setShowPassword(!showPassword)}
              aria-label={t(showPassword ? 'Hide password' : 'Show password')}
            >
              {t(showPassword ? 'Hide' : 'Show')}
            </button>
          }
        />

        <div className="login__row">
          <label className="login__remember">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
            />
            {t('Remember me')}
          </label>
          <a href="#forgot">{t('Forgot password?')}</a>
        </div>

        <button type="submit" className="btn btn--primary" disabled={loading}>
          {t(loading ? 'Signing in…' : 'Sign in')}
        </button>

        <p className="login__footer">
          {t('No account?')} <Link to="/register">{t('Sign up')}</Link>
        </p>
        {MOCK_AUTH && <p className="login__hint">{t('Demo')}: demo@clowncode.dev / password123</p>}
      </form>
    </main>
  );
}
