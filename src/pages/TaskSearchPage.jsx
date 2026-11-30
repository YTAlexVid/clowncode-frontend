import { useEffect, useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { getToken } from '../api/auth';
import { searchTasks } from '../api/client';
import { TOPICS } from '../api/mockData';
import DifficultyBadge from '../components/DifficultyBadge';
import ErrorState from '../components/ErrorState';
import Header from '../components/Header';
import Spinner from '../components/Spinner';
import { useLanguage } from '../i18n/LanguageProvider';
import './TaskSearchPage.scss';

const PAGE_SIZE = 20;
const FILTERS = ['q', 'topic', 'author_id', 'date_from', 'date_to', 'sort'];
const SORT_OPTIONS = {
  relevance: 'Relevance',
  newest: 'Newest first',
  oldest: 'Oldest first',
  title: 'Title (A–Z)',
};

function TaskSearchForm({ filters, onSearch }) {
  const { t } = useLanguage();
  const [dateError, setDateError] = useState(false);

  function submit(event) {
    event.preventDefault();
    const fields = new FormData(event.currentTarget);
    const values = Object.fromEntries(FILTERS.map((name) => [name, fields.get(name).trim()]));
    if (values.date_from && values.date_to && values.date_from > values.date_to) {
      setDateError(true);
      return;
    }
    setDateError(false);
    onSearch(new URLSearchParams(Object.entries(values).filter(([, value]) => value)));
  }

  return (
    <form className="task-search__form" onSubmit={submit} onReset={() => {
      setDateError(false);
      onSearch(new URLSearchParams());
    }}>
      <label className="task-search__query">
        {t('Words in the task')}
        <input type="search" name="q" maxLength={200} defaultValue={filters.q} />
      </label>
      <label>
        {t('Category')}
        <input name="topic" list="task-search-topics" maxLength={30} defaultValue={filters.topic} />
        <datalist id="task-search-topics">
          {TOPICS.map((topic) => <option key={topic} value={topic} />)}
        </datalist>
      </label>
      <label>
        {t('Author ID')}
        <input name="author_id" type="number" min="1" step="1" defaultValue={filters.author_id} />
      </label>
      <label>
        {t('Created from')}
        <input name="date_from" type="date" defaultValue={filters.date_from} />
      </label>
      <label>
        {t('Created to')}
        <input name="date_to" type="date" defaultValue={filters.date_to} />
      </label>
      <label>
        {t('Sort')}
        <select name="sort" defaultValue={filters.sort || 'relevance'}>
          {Object.entries(SORT_OPTIONS).map(([key, label]) => <option key={key} value={key}>{t(label)}</option>)}
        </select>
      </label>
      <div className="task-search__actions">
        <button type="submit" className="btn btn--primary">{t('Search')}</button>
        <button type="reset" className="btn btn--secondary">{t('Reset filters')}</button>
      </div>
      {dateError && <p className="task-search__error" role="alert">{t('The start date must be on or before the end date.')}</p>}
    </form>
  );
}

function TaskSearchResults({ filters, skip, onPage, guest }) {
  const { t } = useLanguage();
  const [data, setData] = useState(null);
  const [error, setError] = useState(false);
  const [attempt, setAttempt] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    searchTasks({ ...filters, skip, limit: PAGE_SIZE }, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) setData(result);
      })
      .catch(() => {
        if (!controller.signal.aborted) setError(true);
      });
    return () => controller.abort();
  }, [filters, skip, attempt]);

  if (error) return <ErrorState title={t('Failed to search tasks')} actionLabel={t('Retry')} onAction={() => {
    setError(false);
    setAttempt((value) => value + 1);
  }} />;
  if (!data) return <Spinner label={t('Loading tasks…')} />;

  return (
    <>
      <p className="task-search__count" role="status">{t('Found: {count}', { count: data.total })}</p>
      {data.items.length ? (
        <ul className="task-search__results">
          {data.items.map((task) => (
            <li key={task.id} className="task-search__result">
              <h2>{guest ? task.title : <Link to={`/tasks/${task.id}`}>{task.title}</Link>}</h2>
              <div className="task-search__metadata">
                {task.difficulty && <DifficultyBadge level={task.difficulty} />}
                {task.topic && <span>{task.topic}</span>}
              </div>
              {task.description && <p>{task.description}</p>}
              {guest && <Link to="/">{t('Sign in to open the task')}</Link>}
            </li>
          ))}
        </ul>
      ) : <ErrorState tone="empty" title={t('No tasks found')} text={t('Try a different phrase or change the filters.')} />}
      {(skip > 0 || skip + PAGE_SIZE < data.total) && (
        <nav className="pagination" aria-label={t('Pagination')}>
          <button type="button" disabled={skip === 0} onClick={() => onPage(Math.max(0, skip - PAGE_SIZE))}>{t('Previous')}</button>
          <button type="button" disabled={skip + PAGE_SIZE >= data.total} onClick={() => onPage(skip + PAGE_SIZE)}>{t('Next')}</button>
        </nav>
      )}
    </>
  );
}

export default function TaskSearchPage() {
  const [params, setParams] = useSearchParams();
  const { t } = useLanguage();
  const guest = !getToken();
  const filters = useMemo(() => Object.fromEntries(
    FILTERS.filter((name) => params.get(name)).map((name) => [name, params.get(name)])
  ), [params]);
  const filterKey = JSON.stringify(filters);
  const skipParam = Number(params.get('skip'));
  const skip = Number.isSafeInteger(skipParam) && skipParam > 0 ? skipParam : 0;

  return (
    <div className="page">
      <Header guest={guest} />
      <main className="container task-search">
        <h1>{t('Task search')}</h1>
        <TaskSearchForm key={filterKey} filters={filters} onSearch={setParams} />
        <TaskSearchResults key={`${filterKey}:${skip}`} filters={filters} skip={skip} guest={guest} onPage={(offset) => {
          const next = new URLSearchParams(params);
          if (offset) next.set('skip', offset);
          else next.delete('skip');
          setParams(next);
        }} />
      </main>
    </div>
  );
}
