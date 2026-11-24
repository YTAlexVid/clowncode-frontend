import { useEffect, useState } from 'react';
import { changeEmail, getCurrentUser, resendVerification } from '../api/client';
import Header from '../components/Header';

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  useEffect(() => {
    getCurrentUser().then((u) => { setUser(u); setEmail(u.email); }).catch((error) => setMessage(error.message));
  }, []);
  const save = async (event) => {
    event.preventDefault();
    try { const u = await changeEmail(email); setUser(u); setMessage('Verification email sent.'); }
    catch (error) { setMessage(error.message); }
  };
  const resend = async () => {
    try { await resendVerification(email); setMessage('If confirmation is needed, a verification email has been sent.'); }
    catch (error) { setMessage(error.message); }
  };
  return <><Header /><main className="container"><h1>Profile</h1>{user && <>
    <p>{user.username}</p><p>{user.email_verified ? 'Email verified' : 'Email not verified'}</p>
    {!user.email_verified && <button type="button" onClick={resend}>Resend verification email</button>}
    <form onSubmit={save}><label htmlFor="profile-email">Email</label>{' '}
      <input id="profile-email" type="email" value={email} required onChange={(e) => setEmail(e.target.value)} />{' '}
      <button type="submit">Change email</button></form></>}
    {message && <p role="status">{message}</p>}</main></>;
}
