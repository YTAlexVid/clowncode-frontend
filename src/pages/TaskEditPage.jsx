import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createTask, deleteTask, getTaskForEdit, getTaskTestCases, updateTask } from '../api/client';
import Header from '../components/Header';
import './TaskEditPage.scss';

const EMPTY = { title: '', description: '', difficulty: 'Easy', topic: '', examples: [], constraints: [], starter_code: {}, test_cases: [] };
export default function TaskEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(EMPTY);
  const [error, setError] = useState('');
  const [ready, setReady] = useState(!id);
  useEffect(() => {
    if (!id) return undefined;
    let active = true;
    Promise.all([getTaskForEdit(id), getTaskTestCases(id)]).then(([data, testCases]) => {
      if (active) { setTask({ ...EMPTY, ...data, test_cases: testCases }); setReady(true); }
    }).catch((e) => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [id]);
  const change = (event) => setTask({ ...task, [event.target.name]: event.target.value });
  const submit = async (event) => {
    event.preventDefault();
    try {
      const { title, description, difficulty, topic, examples, constraints, starter_code, test_cases } = task;
      const data = { title, description, difficulty, topic, examples, constraints, starter_code, test_cases };
      if (id) await updateTask(id, data); else await createTask(data);
      navigate('/tasks');
    } catch (e) { setError(e.message); }
  };
  return <><Header /><main className="container task-edit"><h1>{id ? 'Edit task' : 'Create task'}</h1>
    <p className="task-edit__subtitle">Create or update an algorithm challenge</p>
    {error && <p role="alert">{error}</p>}
    <div className="task-edit__card"><form onSubmit={submit}>
      <p><label>Title <input required maxLength={100} name="title" value={task.title} onChange={change} /></label></p>
      <p><label>Description <textarea required name="description" value={task.description} onChange={change} /></label></p>
      <div className="task-edit__row"><p><label>Difficulty <select name="difficulty" value={task.difficulty} onChange={change}>{['Easy','Medium','Hard'].map((v) => <option key={v}>{v}</option>)}</select></label></p>
      <p><label>Topic <input name="topic" maxLength={30} value={task.topic || ''} onChange={change} /></label></p></div>
      <fieldset><legend>Hidden test cases</legend>
        {task.test_cases.map((testCase, index) => <div key={index}>
          <p><label>Test {index + 1} input <textarea value={testCase.input} maxLength={4096} onChange={(e) => setTask({ ...task, test_cases: task.test_cases.map((t, i) => i === index ? { ...t, input: e.target.value } : t) })} /></label></p>
          <p><label>Test {index + 1} expected output <textarea value={testCase.output} maxLength={65536} onChange={(e) => setTask({ ...task, test_cases: task.test_cases.map((t, i) => i === index ? { ...t, output: e.target.value } : t) })} /></label></p>
          <button className="btn btn--secondary" type="button" onClick={() => setTask({ ...task, test_cases: task.test_cases.filter((_, i) => i !== index) })}>Remove test {index + 1}</button>
        </div>)}
        <button className="btn btn--secondary" type="button" disabled={task.test_cases.length >= 20} onClick={() => setTask({ ...task, test_cases: [...task.test_cases, { input: '', output: '' }] })}>Add test case</button>
      </fieldset>
      <div className="task-edit__actions"><button className="btn btn--primary" type="submit" disabled={!ready}>Save task</button>
      {id && <button className="btn btn--secondary" type="button" onClick={async () => { try { await deleteTask(id); navigate('/tasks'); } catch (e) { setError(e.message); } }}>Delete</button>}</div>
    </form><aside><h2>Task details</h2><p>Create or edit a challenge for the task catalog.</p></aside></div></main></>;
}
