import { Link, useNavigate } from 'react-router-dom';
import './Header.scss';

export function Logo({ large = false }) {
  return (
    <div className={`logo${large ? ' logo--large' : ''}`}>
      <span className="logo__icon">{'</>'}</span>
      <div className="logo__text">
        <strong>ClownCode</strong>
        <small>Practice Algorithms</small>
      </div>
    </div>
  );
}

export default function Header() {
  const navigate = useNavigate();

  const signOut = () => {
    localStorage.removeItem('token');
    navigate('/');
  };

  return (
    <header className="header">
      <Link to="/tasks" className="header__logo">
        <Logo />
      </Link>
      <div className="header__actions">
        <button type="button" className="header__signout" onClick={signOut}>
          Sign out
        </button>
        <span className="header__avatar" title="demo@clowncode.dev">DC</span>
      </div>
    </header>
  );
}
