import { useEffect, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { createTask, deleteTask, getTaskForEdit, updateTask } from '../api/client';
import Header from '../components/Header';

const EMPTY = { title: '', description: '', difficulty: 'Easy', topic: '', examples: [], constraints: [], starter_code: {} };
export default function TaskEditPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const [task, setTask] = useState(EMPTY);
  const [error, setError] = useState('');
  useEffect(() => { if (id) getTaskForEdit(id).then((data) => setTask({ ...EMPTY, ...data })).catch((e) => setError(e.message)); }, [id]);
  const change = (event) => setTask({ ...task, [event.target.name]: event.target.value });
  const submit = async (event) => {
    event.preventDefault();
    try {
      const { title, description, difficulty, topic, examples, constraints, starter_code } = task;
      const data = { title, description, difficulty, topic, examples, constraints, starter_code };
      if (id) await updateTask(id, data); else await createTask(data);
      navigate('/tasks');
    } catch (e) { setError(e.message); }
  };
  return <><Header /><main className="container"><h1>{id ? 'Edit task' : 'Create task'}</h1>{error && <p role="alert">{error}</p>}
    <form onSubmit={submit}>
      <p><label>Title <input required maxLength={100} name="title" value={task.title} onChange={change} /></label></p>
      <p><label>Description <textarea required name="description" value={task.description} onChange={change} /></label></p>
      <p><label>Difficulty <select name="difficulty" value={task.difficulty} onChange={change}>{['Easy','Medium','Hard'].map((v) => <option key={v}>{v}</option>)}</select></label></p>
      <p><label>Topic <input name="topic" maxLength={30} value={task.topic || ''} onChange={change} /></label></p>
      <button type="submit">Save</button>{' '}
      {id && <button type="button" onClick={async () => { try { await deleteTask(id); navigate('/tasks'); } catch (e) { setError(e.message); } }}>Delete</button>}
    </form></main></>;
}
