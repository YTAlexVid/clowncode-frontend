import './feedback.scss';

const LABELS = { accepted: 'Accepted', wrong_answer: 'Wrong Answer', runtime_error: 'Runtime Error', time_limit: 'Time Limit Exceeded' };

export default function ResultBlock({ result }) {
  const accepted = result.status === 'accepted';
  return (
    <section className={`result result--${accepted ? 'ok' : 'fail'}`}>
      <header className="result__head">
        <strong>{LABELS[result.status] || result.status}</strong>
        <span>
          {result.passed} of {result.total} tests passed · {result.runtimeMs} ms
        </span>
      </header>
      <ul className="result__tests">
        {(result.tests || []).map((t, index) => (
          <li key={`${t.name}-${index}`} className={`result__test result__test--${t.passed ? 'ok' : 'fail'}`}>
            <span className="result__mark" aria-hidden="true">{t.passed ? '✓' : '✕'}</span>
            <div>
              <div>{t.name}</div>
              {!t.passed && (
                <div className="result__diff">
                  <div>Expected: <code>{t.expected}</code></div>
                  <div>Actual: <code>{t.actual}</code></div>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
