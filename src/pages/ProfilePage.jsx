import { useEffect, useState } from 'react';
import { changeEmail, deleteAvatar, getCurrentUser, resendVerification, uploadAvatar } from '../api/client';
import Header from '../components/Header';

export default function ProfilePage() {
  const [user, setUser] = useState(null);
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [file, setFile] = useState(null);
  const [preview, setPreview] = useState(null);
  useEffect(() => {
    if (!file) { setPreview(null); return undefined; }
    const url = URL.createObjectURL(file); setPreview(url);
    return () => URL.revokeObjectURL(url);
  }, [file]);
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
    <p>{user.username}</p>
    {(preview || user.avatar_url) && <img src={preview || user.avatar_url} alt="Profile avatar" width="96" height="96" style={{ objectFit: 'cover', borderRadius: '50%' }} />}
    <p><label htmlFor="avatar">Avatar</label>{' '}<input id="avatar" type="file" accept="image/png,image/jpeg,image/webp" onChange={(e) => setFile(e.target.files[0] || null)} /></p>
    <button type="button" disabled={!file} onClick={async () => { try { setUser(await uploadAvatar(file)); setFile(null); setMessage('Avatar updated.'); } catch (error) { setMessage(error.message); } }}>Upload avatar</button>{' '}
    <button type="button" onClick={async () => { try { setUser(await deleteAvatar()); setFile(null); setMessage('Avatar removed.'); } catch (error) { setMessage(error.message); } }}>Remove avatar</button>
    <p>{user.email_verified ? 'Email verified' : 'Email not verified'}</p>
    {!user.email_verified && <button type="button" onClick={resend}>Resend verification email</button>}
    <form onSubmit={save}><label htmlFor="profile-email">Email</label>{' '}
      <input id="profile-email" type="email" value={email} required onChange={(e) => setEmail(e.target.value)} />{' '}
      <button type="submit">Change email</button></form></>}
    {message && <p role="status">{message}</p>}</main></>;
}
