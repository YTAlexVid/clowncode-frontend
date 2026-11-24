import { useEffect, useState } from 'react';
import { changeEmail, deleteAvatar, getCurrentUser, getSubmissionStats, resendVerification, uploadAvatar } from '../api/client';
import { Link } from 'react-router-dom';
import Header from '../components/Header';
import './ProfilePage.scss';

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [stats, setStats] = useState(null);
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  useEffect(() => {
    if (!file) { setPreview(null); return undefined; }
    const url = URL.createObjectURL(file); setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
  useEffect(() => {
    getCurrentUser().then((u) => { setUser(u); setEmail(u.email); }).catch((error) => setMessage(error.message));
    getSubmissionStats().then(setStats).catch(() => {});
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
  return <><Header /><main className="container profile-page">
    <h1>Profile</h1><p className="profile-page__subtitle">Manage your account and track progress</p>
    {message && <p className="profile-page__notice" role="status">{message}</p>}
    {user && <div className="profile-page__grid">
      <section className="profile-page__card"><h2>Account</h2>
        <div className="profile-page__identity"><span className="profile-page__avatar">
          {(preview || user.avatar_url) ? <img src={preview || user.avatar_url} alt="Profile avatar" /> : user.username.slice(0, 2).toUpperCase()}
        </span><div><strong>{user.username}</strong><p>Avatar preview</p></div></div>
        <label className="profile-page__file" htmlFor="avatar">Choose avatar</label>
        <input id="avatar" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setFile(e.target.files[0] || null)} />
        <div className="profile-page__actions"><button className="btn btn--primary" type="button" disabled={!file} onClick={async () => { try { setUser(await uploadAvatar(file)); setFile(null); setMessage('Avatar updated.'); } catch (error) { setMessage(error.message); } }}>Upload avatar</button>
          <button className="btn btn--secondary" type="button" onClick={async () => { try { setUser(await deleteAvatar()); setFile(null); setMessage('Avatar removed.'); } catch (error) { setMessage(error.message); } }}>Remove</button></div>
        <form onSubmit={save}><label htmlFor="profile-email">Email address</label>
          <input id="profile-email" type="email" value={email} required onChange={(e) => setEmail(e.target.value)} />
          <button className="btn btn--secondary" type="submit">Change email</button></form>
        <p className="profile-page__verified">{user.email_verified ? 'Email verified' : 'Email not verified'}</p>
        {!user.email_verified && <button type="button" className="btn btn--secondary" onClick={resend}>Resend verification email</button>}
      </section>
      <section className="profile-page__card"><h2>Solution statistics</h2>
        {stats ? <dl className="profile-page__stats"><div><dt>Solved</dt><dd>{stats.solved_tasks}</dd></div><div><dt>Accepted</dt><dd>{stats.accepted}</dd></div><div><dt>Success rate</dt><dd>{(stats.success_rate * 100).toFixed(1)}%</dd></div></dl> : <p>Statistics unavailable</p>}
        <Link to="/submissions">My submissions →</Link>
      </section>
    </div>}
  </main></>;
}
