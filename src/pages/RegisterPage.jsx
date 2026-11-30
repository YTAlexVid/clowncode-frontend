import LanguageSwitch from '../components/LanguageSwitch';
import { useLanguage } from '../i18n/LanguageProvider';
import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MOCK_AUTH, register, resendVerification } from '../api/client';
import { Logo } from '../components/Header';
import FormField from '../components/FormField';
import Alert from '../components/Alert';
import './LoginPage.scss';

export default function RegisterPage() {
  const { t } = useLanguage();
  const [form, setForm] = useState({ username: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [complete, setComplete] = useState(false);
  const [pending, setPending] = useState(false);
  const change = (event) => setForm({ ...form, [event.target.name]: event.target.value });
  const submit = async (event) => {
    event.preventDefault(); setError('');
    if (form.password.length < 8) { setError('Password must be at least 8 characters'); return; }
    setPending(true);
    try { await register(form); setComplete(true); }
    catch (err) { setError(err.message); }
    finally { setPending(false); }
  };
  return <main className="login"><form className="login__card" onSubmit={submit}>
    <LanguageSwitch />
        <Logo large /><h1>{t('Create account')}</h1>
    {error && <Alert onClose={() => setError('')}>{t(error)}</Alert>}
    {complete ? <><p role="status">{t('Check your email for a verification link before signing in.')}</p>
      <button className="btn btn--secondary" type="button" onClick={() => resendVerification(form.email).catch((err) => setError(err.message))}>{t('Resend verification email')}</button></> : <>
      {MOCK_AUTH && <p>{t('Registration requires a real backend.')}</p>}
      <FormField id="username" name="username" label={t('Username')} required maxLength={50} value={form.username} onChange={change} />
      <FormField id="email" name="email" type="email" label={t('Email')} required value={form.email} onChange={change} />
      <FormField id="password" name="password" type="password" label={t('Password')} required value={form.password} onChange={change} />
      <button type="submit" className="btn btn--primary" disabled={pending || MOCK_AUTH}>{t(pending ? 'Creating…' : 'Sign up')}</button></>}
    <p><Link to="/">{t('Back to sign in')}</Link></p>
  </form></main>;
}
