import { useLanguage } from '../i18n/LanguageProvider';
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getSubmissionHistory } from '../api/client';
import Header from '../components/Header';
import './SubmissionsPage.scss';

const STATUSES = { accepted: "Accepted", wrong_answer: "Wrong answer", runtime_error: "Runtime error", time_limit: "Time limit" };
const LIMIT = 10;
export default function SubmissionsPage() {
  const { language, t: translate } = useLanguage();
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
  return <><Header /><main className="container submissions-page"><h1>{translate("My submissions")}</h1>
    <p className="submissions-page__subtitle">{translate("Review your progress and filter previous submissions")}</p>
    <form className="submissions-page__filters" onSubmit={(event) => { event.preventDefault(); setFilters(draft); setPage(0); }}>
      <label>{translate("Status")} <select name="status" value={draft.status} onChange={update}><option value="">{translate("All statuses")}</option><option value="accepted">{translate("Accepted")}</option><option value="wrong_answer">{translate("Wrong answer")}</option><option value="runtime_error">{translate("Runtime error")}</option><option value="time_limit">{translate("Time limit")}</option></select></label>
      <label>{translate("Language")} <select name="language" value={draft.language} onChange={update}><option value="">{translate("All languages")}</option>{['python','javascript','java','cpp'].map((x) => <option key={x}>{x}</option>)}</select></label>
      <label>{translate("Task ID")} <input name="task_id" type="number" min="1" value={draft.task_id} onChange={update} placeholder={translate("All tasks")} /></label>
      <button type="submit" className="btn btn--primary">{translate("Apply filters")}</button>
    </form>
    {error && <p role="alert">{translate(error)}</p>}
    <div className="submissions-page__table"><table><thead><tr><th>{translate("Task")}</th><th>{translate("Language")}</th><th>{translate("Status")}</th><th>{translate("Submitted")}</th></tr></thead>
      <tbody>{result.items.map((item) => <tr key={item.id}><td><Link to={`/tasks/${item.task_id}`}>{translate("Task")} {item.task_id}</Link></td><td>{item.language}</td><td className={item.status === 'accepted' ? 'is-accepted' : 'is-failed'}>{translate(STATUSES[item.status] || item.status.replaceAll('_', ' '))}</td><td>{new Date(item.submitted_at).toLocaleString(language)}</td></tr>)}</tbody></table>
      {result.items.length === 0 && !error && <p>{translate("No submissions found.")}</p>}</div>
    <nav className="submissions-page__pagination" aria-label={translate("Submissions pagination")}><button type="button" disabled={page === 0} onClick={() => setPage(page - 1)}>{translate("Previous")}</button>
      <span>{page + 1}</span><button type="button" disabled={(page + 1) * LIMIT >= result.total} onClick={() => setPage(page + 1)}>{translate("Next")}</button></nav>
  </main></>;
}
