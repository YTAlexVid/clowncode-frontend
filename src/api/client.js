import axios from 'axios';
import { mockGetTasks, mockLogin, makeError } from './mockData';
import { mockGetProblem, mockSubmit } from './mockProblems';

export const USE_MOCK = import.meta.env.VITE_USE_MOCK !== 'false';

const http = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:8000',
});

http.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Приводит ошибку axios к виду { kind, message }, которое понимают экраны
function normalize(err, fallback) {
  if (err.kind) return err;
  if (!err.response) return makeError('network', 'Cannot reach the server. Check your connection.');
  const status = err.response.status;
  const detail = err.response.data?.detail;
  if (status === 401) return makeError('auth', detail || 'Incorrect email or password');
  if (status === 404) return makeError('notfound', detail || 'Not found');
  if (status === 501) return makeError('server', 'This feature is not available yet');
  return makeError('server', typeof detail === 'string' ? detail : fallback);
}

async function call(request, fallback) {
  try {
    return await request();
  } catch (err) {
    throw normalize(err, fallback);
  }
}

export function login(email, password) {
  if (USE_MOCK) return mockLogin(email, password);
  return call(
    async () => (await http.post('/auth/login', { email, password })).data,
    'Login failed'
  );
}

export function getTasks() {
  if (USE_MOCK) return mockGetTasks();
  return call(async () => (await http.get('/tasks/')).data, 'Failed to load tasks');
}

export function getProblem(id) {
  if (USE_MOCK) return mockGetProblem(id);
  return call(async () => (await http.get(`/tasks/${id}`)).data, 'Failed to load the problem');
}

export function submitSolution({ taskId, language, code }) {
  if (USE_MOCK) return mockSubmit({ taskId, language, code });
  return call(
    async () => (await http.post('/submissions/', { task_id: taskId, language, code })).data,
    'Server error. Solution was not submitted'
  );
}
