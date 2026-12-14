import { useEffect, useState } from 'react';
import { getUsers, updateUsername } from '../api/client';
import Header from '../components/Header';
import Spinner from '../components/Spinner';
import ErrorState from '../components/ErrorState';
import { useLanguage } from '../i18n/LanguageProvider';
import './AdminUsersPage.scss';

const PAGE_SIZE = 25;
const FETCH_SIZE = 100;

export default function AdminUsersPage() {
  const { t } = useLanguage();
  const [users, setUsers] = useState(null);
  const [failure, setFailure] = useState(false);
  const [reload, setReload] = useState(0);
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(0);
  const [edit, setEdit] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    let active = true;
    async function loadUsers() {
      const result = [];
      for (let skip = 0; active; skip += FETCH_SIZE) {
        const batch = await getUsers({ skip, limit: FETCH_SIZE });
        result.push(...batch);
        if (batch.length < FETCH_SIZE) break;
      }
      if (active) setUsers(result);
    }
    loadUsers().catch(() => { if (active) setFailure(true); });
    return () => { active = false; };
  }, [reload]);

  const needle = query.trim().toLowerCase();
  const matches = (users || []).filter((user) => user.username.toLowerCase().includes(needle));
  const last = Math.max(0, Math.ceil(matches.length / PAGE_SIZE) - 1);
  const currentPage = Math.min(page, last);

  async function save(event) {
    event.preventDefault();
    const username = edit.username.trim();
    if (!username || saving) return;
    setSaving(true);
    setMessage('');
    try {
      const updated = await updateUsername(edit.id, username);
      setUsers((current) => current.map((user) => user.id === updated.id ? { ...user, username: updated.username } : user));
      setEdit(null);
      setMessage('Username saved');
    } catch (error) {
      setMessage(error.message || 'Could not save the username');
    } finally {
      setSaving(false);
    }
  }

  return <>
    <Header />
    <main className="container admin-users">
      <h1>{t('Manage users')}</h1>
      {failure ? (
        <ErrorState title={t('Failed to load users')} actionLabel={t('Retry')} onAction={() => {
          setFailure(false);
          setReload((count) => count + 1);
        }} />
      ) : users === null ? <Spinner label={t('Loading users…')} /> : <>
        <label>{t('Search users')}
          <input type="search" value={query} onChange={(event) => {
            setQuery(event.target.value);
            setPage(0);
          }} />
        </label>
        {message && <p role="status">{t(message)}</p>}
        {edit && <form onSubmit={save} className="admin-users__edit">
          <label>{t('Username')}
            <input autoFocus required maxLength={50} value={edit.username} onChange={(event) =>
              setEdit({ ...edit, username: event.target.value })
            } />
          </label>
          <button type="submit" className="btn btn--primary" disabled={saving}>{t('Save')}</button>
          <button type="button" className="btn btn--secondary" disabled={saving} onClick={() => setEdit(null)}>{t('Cancel')}</button>
        </form>}
        {matches.length === 0 ? <p>{t('No users found')}</p> : (
          <ul className="admin-users__list">
            {matches.slice(currentPage * PAGE_SIZE, (currentPage + 1) * PAGE_SIZE).map((user) => (
              <li key={user.id}>
                <span>{user.username}</span>
                <button type="button" className="btn btn--secondary" disabled={saving} onClick={() => {
                  setEdit({ id: user.id, username: user.username });
                  setMessage('');
                }}>{t('Edit username')}</button>
              </li>
            ))}
          </ul>
        )}
        {last > 0 && <nav className="pagination" aria-label={t('Pagination')}>
          <button type="button" disabled={currentPage === 0} onClick={() => setPage(currentPage - 1)}>{t('Previous')}</button>
          <button type="button" disabled={currentPage >= last} onClick={() => setPage(currentPage + 1)}>{t('Next')}</button>
        </nav>}
      </>}
    </main>
  </>;
}
