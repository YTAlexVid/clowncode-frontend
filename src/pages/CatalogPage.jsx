import { useLanguage } from '../i18n/LanguageProvider';
import { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { getTasks } from '../api/client';
import { getRole } from '../api/auth';
import { TOPICS } from '../api/mockData';
import DifficultyBadge from '../components/DifficultyBadge';
import ErrorState from '../components/ErrorState';
import Header from '../components/Header';
import Spinner from '../components/Spinner';
import './CatalogPage.scss';

const LEVELS = ['Easy', 'Medium', 'Hard'];
const PAGE_SIZE = 5;

export default function CatalogPage() {
  const { t } = useLanguage();
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [status, setStatus] = useState('loading'); // loading | ready | error
  const [difficulty, setDifficulty] = useState(null);
  const [topic, setTopic] = useState(null);
  const [page, setPage] = useState(1);
  const [search, setSearch] = useState('');
  const [solved, setSolved] = useState(false);
  const [sort, setSort] = useState('id');

  const load = useCallback(async () => {
    setStatus('loading');
    try {
      setTasks(await getTasks({ search: search || undefined, solved, sort }));
      setStatus('ready');
    } catch {
      setStatus('error');
    }
  }, [search, solved, sort]);

  useEffect(() => {
    load();
  }, [load]);

  // темы берем из загруженных задач; известные идут в привычном порядке, остальные по алфавиту
  const topics = useMemo(() => {
    const present = [...new Set(tasks.map((t) => t.topic).filter(Boolean))];
    const known = TOPICS.filter((t) => present.includes(t));
    const other = present.filter((t) => !TOPICS.includes(t)).sort();
    return [...known, ...other];
  }, [tasks]);

  const filtered = tasks.filter(
    (t) => (!difficulty || t.difficulty === difficulty) && (!topic || t.topic === topic)
  );
  const pages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const visible = filtered.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  const toggle = (current, value, setter) => {
    setter(current === value ? null : value);
    setPage(1);
  };

  const reset = () => {
    setSearch('');
    setSolved(false);
    setSort('id');
    setDifficulty(null);
    setTopic(null);
    setPage(1);
  };

  return (
    <div className="page">
      <Header />
      <main className="container catalog">
        <div className="catalog__head">
          <div>
            <h1>{t('Task catalog')}</h1>
            <p>{t('Sharpen your skills with focused algorithm challenges')}</p>
          </div>
          <div className="catalog__actions">
            {status === 'ready' && <span className="catalog__count">{t('{count} tasks', { count: filtered.length })}</span>}
            {getRole() === 'admin' && (
              <button className="btn btn--primary" type="button" onClick={() => navigate('/tasks/new')}>
                {t('Create task')}
              </button>
            )}
          </div>
        </div>

        <div className="catalog__filters">
          <div className="catalog__controls">
            <label className="catalog__field">
              {t('Search')}
              <input type="search" value={search} onChange={(event) => {
                setSearch(event.target.value);
                setPage(1);
              }} />
            </label>
            <label className="catalog__field">
              {t('Sort')}
              <select value={sort} onChange={(event) => {
                setSort(event.target.value);
                setPage(1);
              }}>
                <option value="id">ID</option>
                <option value="title">{t('Title')}</option>
                <option value="difficulty">{t('Difficulty')}</option>
              </select>
            </label>
            <label className="catalog__checkbox">
              <input type="checkbox" checked={solved} onChange={(event) => {
                setSolved(event.target.checked);
                setPage(1);
              }} />
              {t('Solved by me')}
            </label>
          </div>
          <div className="catalog__group">
            <span>{t('Difficulty')}</span>
            {LEVELS.map((l) => (
              <button
                key={l}
                type="button"
                className={`chip${difficulty === l ? ' chip--active' : ''}`}
                aria-pressed={difficulty === l}
                onClick={() => toggle(difficulty, l, setDifficulty)}
              >
                {t(l)}
              </button>
            ))}
          </div>
          <div className="catalog__group">
            <span>{t('Topic')}</span>
            {topics.map((t) => (
              <button
                key={t}
                type="button"
                className={`chip${topic === t ? ' chip--active' : ''}`}
                aria-pressed={topic === t}
                onClick={() => toggle(topic, t, setTopic)}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

        {status === 'loading' && <Spinner label={t('Loading tasks…')} />}

        {status === 'error' && (
          <ErrorState
            title={t('Failed to load tasks')}
            text={t('Check your connection and try again')}
            actionLabel={t('Retry')}
            onAction={load}
          />
        )}

        {status === 'ready' && filtered.length === 0 && (
          <ErrorState
            tone="empty"
            title={t('No tasks match your filters')}
            actionLabel={t('Reset filters')}
            onAction={reset}
          />
        )}

        {status === 'ready' && filtered.length > 0 && (
          <>
            <ul className="tasks">
              {visible.map((t) => (
                <li key={t.id}>
                  <button type="button" className="tasks__row" onClick={() => navigate(`/tasks/${t.id}`)}>
                    <span className="tasks__id">{String(t.id).padStart(4, '0')}</span>
                    <span className="tasks__title">{t.title}</span>
                    <DifficultyBadge level={t.difficulty} />
                    <span className="tasks__topic">{t.topic}</span>
                  </button>
                </li>
              ))}
            </ul>

            <nav className="pagination" aria-label={t('Pagination')}>
              <button type="button" disabled={page === 1} onClick={() => setPage(page - 1)}>
                {t('Previous')}
              </button>
              {Array.from({ length: pages }, (_, i) => i + 1).map((n) => (
                <button
                  key={n}
                  type="button"
                  className={n === page ? 'is-active' : ''}
                  onClick={() => setPage(n)}
                >
                  {n}
                </button>
              ))}
              <button type="button" disabled={page === pages} onClick={() => setPage(page + 1)}>
                {t('Next')}
              </button>
            </nav>
          </>
        )}
      </main>
    </div>
  );
}
