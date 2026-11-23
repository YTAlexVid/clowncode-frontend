import { useEffect, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { verifyEmail } from '../api/client';

const pendingVerifications = new Map();
function verifyOnce(token) {
  if (!pendingVerifications.has(token)) pendingVerifications.set(token, verifyEmail(token));
  return pendingVerifications.get(token);
}

export default function VerifyEmailPage() {
  const [params] = useSearchParams();
  const [message, setMessage] = useState('Verifying your email…');
  const token = params.get('token');
  useEffect(() => {
    if (!token) { setMessage('Verification link is invalid.'); return; }
    let active = true;
    verifyOnce(token).then(() => active && setMessage('Your email is verified.'))
      .catch(() => active && setMessage('This verification link is invalid or expired.'));
    return () => { active = false; };
  }, [token]);
  return <main className="container"><h1>Email verification</h1><p role="status">{message}</p><Link to="/">Sign in</Link></main>;
}
