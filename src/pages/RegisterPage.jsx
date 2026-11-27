import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MOCK_AUTH, register, resendVerification } from '../api/client';
import { Logo } from '../components/Header';
import FormField from '../components/FormField';
import Alert from '../components/Alert';
import './LoginPage.scss';

export default function RegisterPage() {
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
    <Logo large /><h1>Create account</h1>
    {error && <Alert onClose={() => setError('')}>{error}</Alert>}
    {complete ? <><p role="status">Check your email for a verification link before signing in.</p>
      <button className="btn btn--secondary" type="button" onClick={() => resendVerification(form.email).catch((err) => setError(err.message))}>Resend verification email</button></> : <>
      {MOCK_AUTH && <p>Registration requires a real backend.</p>}
      <FormField id="username" name="username" label="Username" required maxLength={50} value={form.username} onChange={change} />
      <FormField id="email" name="email" type="email" label="Email" required value={form.email} onChange={change} />
      <FormField id="password" name="password" type="password" label="Password" required value={form.password} onChange={change} />
      <button type="submit" className="btn btn--primary" disabled={pending || MOCK_AUTH}>{pending ? 'Creating…' : 'Sign up'}</button></>}
    <p><Link to="/">Back to sign in</Link></p>
  </form></main>;
}
