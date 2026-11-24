import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSubmissionHistory } from '../api/client';
import Header from '../components/Header';
import './SubmissionsPage.scss';

const LIMIT = 10;
export default function SubmissionsPage() {
  const [filters, setFilters] = useState({ status: '', language: '', task_id: '' });
  const [draft, setDraft] = useState(filters);
  const [page, setPage] = useState(0);
  const [result, setResult] = useState({ total: 0, items: [] });
  const [error, setError] = useState('');
  useEffect(() => {
    let active = true;
    const params = Object.fromEntries(Object.entries(filters).filter(([, value]) => value));
    getSubmissionHistory({ ...params, skip: page * LIMIT, limit: LIMIT })
      .then((value) => { if (active) { setResult(value); setError(''); } })
      .catch((err) => { if (active) setError(err.message); });
    return () => { active = false; };
  }, [filters, page]);
  const update = (event) => setDraft({ ...draft, [event.target.name]: event.target.value });
  return <><Header /><main className="container submissions-page"><h1>My submissions</h1>
    <p className="submissions-page__subtitle">Review your progress and filter previous submissions</p>
    <form className="submissions-page__filters" onSubmit={(event) => { event.preventDefault(); setFilters(draft); setPage(0); }}>
      <label>Status <select name="status" value={draft.status} onChange={update}><option value="">All statuses</option><option value="accepted">Accepted</option><option value="wrong_answer">Wrong answer</option><option value="runtime_error">Runtime error</option><option value="time_limit">Time limit</option></select></label>
      <label>Language <select name="language" value={draft.language} onChange={update}><option value="">All languages</option>{['python','javascript','java','cpp'].map((x) => <option key={x}>{x}</option>)}</select></label>
      <label>Task ID <input name="task_id" type="number" min="1" value={draft.task_id} onChange={update} placeholder="All tasks" /></label>
      <button type="submit" className="btn btn--primary">Apply filters</button>
    </form>
    {error && <p role="alert">{error}</p>}
    <div className="submissions-page__table"><table><thead><tr><th>Task</th><th>Language</th><th>Status</th><th>Submitted</th></tr></thead>
      <tbody>{result.items.map((item) => <tr key={item.id}><td><Link to={`/tasks/${item.task_id}`}>Task {item.task_id}</Link></td><td>{item.language}</td><td className={item.status === 'accepted' ? 'is-accepted' : 'is-failed'}>{item.status.replaceAll('_', ' ')}</td><td>{new Date(item.submitted_at).toLocaleString()}</td></tr>)}</tbody></table>
      {result.items.length === 0 && !error && <p>No submissions found.</p>}</div>
    <nav className="submissions-page__pagination" aria-label="Submissions pagination"><button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>
      <span>{page + 1}</span><button type="button" disabled={(page + 1) * LIMIT >= result.total} onClick={() => setPage(page + 1)}>Next</button></nav>
  </main></>;
}
