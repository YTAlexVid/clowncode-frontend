import { useLanguage } from '../i18n/LanguageProvider';
import { useCallback, useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import Editor from '@monaco-editor/react';
import { getProblem, submitSolution } from '../api/client';
import { getRole } from '../api/auth';
import { LANGUAGES, STARTER_CODE } from '../api/mockProblems';
import Alert from '../components/Alert';
import DifficultyBadge from '../components/DifficultyBadge';
import ErrorState from '../components/ErrorState';
import Header from '../components/Header';
import ResultBlock from '../components/ResultBlock';
import Spinner from '../components/Spinner';
import Toast from '../components/Toast';
import './ProblemPage.scss';

// Шаблон под выбранный язык: из задачи, а если его нет (заглушки) - общий
const starterFor = (problem, language) =>
  problem?.starterCode?.[language] ?? STARTER_CODE[language];

export default function ProblemPage() {
  const { t: translate } = useLanguage();
  const { id } = useParams();
  const [problem, setProblem] = useState(null);
  const [loadStatus, setLoadStatus] = useState('loading'); // loading | ready | error | notfound
  const [language, setLanguage] = useState('python');
  const [code, setCode] = useState(STARTER_CODE.python);
  const [phase, setPhase] = useState('idle'); // idle | running | done
  const [result, setResult] = useState(null);
  const [formError, setFormError] = useState('');
  const [toast, setToast] = useState('');

  const loadProblem = useCallback(async () => {
    setLoadStatus('loading');
    try {
      setProblem(await getProblem(id));
      setLoadStatus('ready');
    } catch (err) {
      setLoadStatus(err.kind === 'notfound' ? 'notfound' : 'error');
    }
  }, [id]);

  useEffect(() => {
    loadProblem();
  }, [loadProblem]);

  // когда задача загружена, подставляем ее шаблон в редактор
  useEffect(() => {
    if (problem) setCode(starterFor(problem, language));
    // язык меняется отдельно (changeLanguage), здесь важна только смена задачи
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [problem]);

  const changeLanguage = (e) => {
    const next = e.target.value;
    setLanguage(next);
    setCode(starterFor(problem, next));
    setResult(null);
    setPhase('idle');
    setFormError('');
  };

  const submit = async () => {
    setToast('');
    setFormError('');
    if (!code.trim()) {
      setFormError('Write some code before submitting.');
      return;
    }
    setPhase('running');
    setResult(null);
    try {
      setResult(await submitSolution({ taskId: Number(id), language, code }));
      setPhase('done');
    } catch (err) {
      setPhase('idle');
      setToast(err.message);
    }
  };

  if (loadStatus !== 'ready') {
    return (
      <div className="page">
        <Header />
        <main className="container">
          {loadStatus === 'loading' && <Spinner label={translate("Loading problem…")} />}
          {loadStatus === 'error' && (
            <ErrorState
              title={translate("Failed to load the problem")}
              text={translate("Check your connection and try again")}
              actionLabel={translate("Retry")}
              onAction={loadProblem}
            />
          )}
          {loadStatus === 'notfound' && (
            <ErrorState
              tone="empty"
              title={translate("Problem not found")}
              actionLabel={translate("Back to catalog")}
              onAction={() => window.history.back()}
            />
          )}
        </main>
      </div>
    );
  }

  return (
    <div className="page">
      <Header />
      {toast && (
        <Toast
          message={translate(toast)}
          actionLabel={translate("Retry")}
          onAction={submit}
          onClose={() => setToast('')}
        />
      )}

      <main className="problem">
        <section className="problem__statement">
          <Link to="/tasks" className="problem__back">{translate("← Back to catalog")}</Link>
          {getRole() === 'admin' && <Link to={`/tasks/${id}/edit`}>{translate("Edit task")}</Link>}
          <div className="problem__title">
            <h1>{problem.title}</h1>
            <DifficultyBadge level={problem.difficulty} />
          </div>
          <p className="problem__topic">
            {translate("Topic")}: {problem.topic}
            {problem.acceptance && ` · ${translate("Acceptance {rate}", { rate: problem.acceptance })}`}
          </p>
          <p className="problem__intro">{problem.intro}</p>

          {problem.examples.length > 0 && (
            <>
              <h3>{translate("Examples")}</h3>
              {problem.examples.map((ex, i) => (
                <div className="problem__example" key={i}>
                  <div><b>{translate("Input:")}</b> <code>{ex.input}</code></div>
                  <div><b>{translate("Output:")}</b> <code>{ex.output}</code></div>
                  {ex.explanation && (
                    <div className="problem__explanation"><b>{translate("Explanation:")}</b> {ex.explanation}</div>
                  )}
                </div>
              ))}
            </>
          )}

          {problem.constraints.length > 0 && (
            <>
              <h3>{translate("Constraints")}</h3>
              <ul>
                {problem.constraints.map((c) => (
                  <li key={c}>{c}</li>
                ))}
              </ul>
            </>
          )}
        </section>

        <section className="problem__workspace">
          <div className="problem__toolbar">
            <select value={language} onChange={changeLanguage} aria-label={translate("Language")}>
              {LANGUAGES.map((l) => (
                <option key={l.id} value={l.id}>{l.label}</option>
              ))}
            </select>
            <button
              type="button"
              className="btn btn--primary"
              onClick={submit}
              disabled={phase === 'running'}
            >
              {translate(phase === "running" ? "Running…" : "Submit")}
            </button>
          </div>

          <div className="problem__editor">
            <Editor
              height="100%"
              language={language}
              value={code}
              onChange={(v) => {
                setCode(v ?? '');
                setFormError('');
              }}
              theme="vs-light"
              options={{ minimap: { enabled: false }, fontSize: 14, scrollBeyondLastLine: false }}
            />
          </div>

          {formError && <Alert onClose={() => setFormError('')}>{translate(formError)}</Alert>}

          <div className="problem__result">
            {phase === 'idle' && !formError && (
              <p className="problem__placeholder">{translate("Test results will appear here after you submit.")}</p>
            )}
            {phase === 'running' && <Spinner label={translate("Running tests…")} />}
            {phase === 'done' && result && <ResultBlock result={result} />}
          </div>
        </section>
      </main>
    </div>
  );
}
