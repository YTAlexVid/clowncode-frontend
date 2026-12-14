import { useLanguage } from '../i18n/LanguageProvider';
import './feedback.scss';

const LABELS = { accepted: 'Accepted', wrong_answer: 'Wrong answer', runtime_error: 'Runtime error', time_limit: 'Time limit' };

export default function ResultBlock({ result }) {
  const { t: translate } = useLanguage();
  const accepted = result.status === 'accepted';
  return (
    <section className={`result result--${accepted ? 'ok' : 'fail'}`}>
      <header className="result__head">
        <strong>{translate(LABELS[result.status] || result.status)}</strong>
        <span>
          {translate("{passed} of {total} tests passed · {time} ms", { passed: result.passed, total: result.total, time: result.runtimeMs })}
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
                  <div>{translate("Expected:")} <code>{t.expected}</code></div>
                  <div>{translate("Actual:")} <code>{t.actual}</code></div>
                </div>
              )}
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}
