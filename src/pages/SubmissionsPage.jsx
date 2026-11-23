import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSubmissionHistory } from '../api/client';
import Header from '../components/Header';

const LIMIT = 10;
export default function SubmissionsPage() {
  const [filters, setFilters] = useState({ status: '', language: '', task_id: '' });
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
  const update = (event) => { setFilters({ ...filters, [event.target.name]: event.target.value }); setPage(0); };
  return <><Header /><main className="container"><h1>My submissions</h1>
    <label>Status <select name="status" value={filters.status} onChange={update}><option value="">All</option><option value="accepted">Accepted</option><option value="wrong_answer">Wrong answer</option></select></label>{' '}
    <label>Language <select name="language" value={filters.language} onChange={update}><option value="">All</option>{['python','javascript','java','cpp'].map((x) => <option key={x}>{x}</option>)}</select></label>{' '}
    <label>Task ID <input name="task_id" type="number" min="1" value={filters.task_id} onChange={update} /></label>
    {error && <p role="alert">{error}</p>}
    <ul>{result.items.map((item) => <li key={item.id}><Link to={`/tasks/${item.task_id}`}>Task {item.task_id}</Link> · {item.language} · {item.status} · {new Date(item.submitted_at).toLocaleString()}</li>)}</ul>
    <button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}>Previous</button>{' '}
    <span>Page {page + 1}</span>{' '}<button type="button" disabled={(page + 1) * LIMIT >= result.total} onClick={() => setPage(page + 1)}>Next</button>
  </main></>;
}
