import axios from 'axios';
import { API_TIMEOUT, API_URL, MOCK_AUTH, MOCK_TASKS, USE_MOCK } from './config';
import { clearToken, getToken } from './auth';
import { mockGetTasks, mockLogin, makeError } from './mockData';
import { mockGetProblem, mockSubmit } from './mockProblems';
import { toCatalogItem, toProblem } from './tasks';
import { toResult } from './submissions';
import { log } from '../logger';

export { USE_MOCK, MOCK_AUTH, MOCK_TASKS, API_URL };

const http = axios.create({ baseURL: API_URL, timeout: API_TIMEOUT });

http.interceptors.request.use((config) => {
  const token = getToken();
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Токен просрочен или недействителен: чистим его и возвращаем на экран входа.
// Ошибку самого логина (неверный пароль) не трогаем.
http.interceptors.response.use(
  (response) => response,
  (error) => {
    const isLogin = error.config?.url?.includes('/auth/login');
    if (error.response?.status === 401 && !isLogin && getToken()) {
      clearToken();
      window.location.assign('/?expired=1');
    }
    return Promise.reject(error);
  }
);

// Приводит ошибку axios к виду { kind, message }, которое понимают экраны
function normalize(err, fallback) {
  if (err.kind) return err;
  if (err.code === 'ECONNABORTED') {
    return makeError('network', `The server did not respond in ${API_TIMEOUT / 1000} s. Try again later.`);
  }
  if (!err.response) {
    return makeError(
      'network',
      `Cannot reach the server at ${API_URL}. Check that it is running and that both machines are in the same VPN network.`
    );
  }
  const status = err.response.status;
  const detail = err.response.data?.detail;
  if (status === 401) return makeError('auth', typeof detail === 'string' ? detail : 'Incorrect email or password');
  if (status === 404) return makeError('notfound', typeof detail === 'string' ? detail : 'Not found');
  if (status === 422) return makeError('validation', 'Some fields are filled in incorrectly');
  if (status === 501) return makeError('server', 'This feature is not available yet');
  return makeError('server', typeof detail === 'string' ? detail : fallback);
}

async function call(request, fallback) {
  try {
    return await request();
  } catch (err) {
    if (err.code === 'ERR_CANCELED') throw err;
    log('warning', `API request failed (${err.response?.status || 'network error'})`);
    throw normalize(err, fallback);
  }
}

export function login(email, password) {
  if (MOCK_AUTH) return mockLogin(email, password);
  return call(
    async () => (await http.post('/auth/login', { email, password })).data,
    'Login failed'
  );
}

// Данные текущего пользователя по JWT (GET /auth/me)
export async function getCurrentUser() {
  if (MOCK_AUTH) return { username: 'demo', email: 'demo@clowncode.dev', email_verified: true };
  return call(async () => (await http.get('/auth/me')).data, 'Failed to load the profile');
}

export const verifyEmail = (token) => call(async () => (await http.get('/auth/verify-email', { params: { token } })).data, 'Verification failed');
export const resendVerification = (email) => call(async () => (await http.post('/auth/resend-verification', email ? { email } : undefined)).data, 'Failed to resend verification');
export const changeEmail = (email) => call(async () => (await http.put('/auth/email', { email })).data, 'Failed to change email');
export const uploadAvatar = (file) => call(async () => {
  const form = new FormData(); form.append('file', file);
  return (await http.post('/users/me/avatar', form)).data;
}, 'Failed to upload avatar');
export const deleteAvatar = () => call(async () => (await http.delete('/users/me/avatar')).data, 'Failed to remove avatar');
export const getUsers = (params) => MOCK_AUTH ? Promise.resolve([]) : call(async () => (await http.get('/users/', { params })).data, 'Failed to load users');
export const getSubmissionHistory = (params) => call(async () => (await http.get('/submissions/me/history', { params })).data, 'Failed to load submissions');
export const getSubmissionStats = () => call(async () => (await http.get('/submissions/me/stats')).data, 'Failed to load statistics');
export const getDialogs = () => call(async () => (await http.get('/chat/dialogs')).data, 'Failed to load dialogs');
export const getPrivateMessages = (userId) => call(async () => (await http.get(`/chat/dialogs/${userId}/messages`)).data, 'Failed to load messages');
export const markDialogRead = (userId) => call(async () => (await http.post(`/chat/dialogs/${userId}/read`)).data, 'Failed to mark messages as read');
export const register = (data) => call(async () => (await http.post('/auth/register', data)).data, 'Registration failed');

// Проверка доступности сервера (GET /health: сервер и база данных), используется индикатором в шапке
export async function checkHealth() {
  if (MOCK_AUTH && MOCK_TASKS) return { mock: true };
  await call(async () => (await http.get('/health')).data, 'Server is not responding');
  return { mock: false };
}

export function getTasks(params = {}) {
  if (MOCK_TASKS) return mockGetTasks();
  return call(
    async () => (await http.get('/tasks/', { params: { limit: 200, ...params } })).data.map(toCatalogItem),
    'Failed to load tasks'
  );
}

export const getTaskForEdit = (id) => call(async () => (await http.get(`/tasks/${id}`)).data, 'Failed to load task');
export const getTaskTestCases = (id) => call(async () => (await http.get(`/tasks/${id}/test-cases`)).data.test_cases, 'Failed to load test cases');
export const createTask = (task) => call(async () => (await http.post('/tasks/', task)).data, 'Failed to create task');
export const updateTask = (id, task) => call(async () => (await http.put(`/tasks/${id}`, task)).data, 'Failed to update task');
export const deleteTask = (id) => call(async () => (await http.delete(`/tasks/${id}`)).data, 'Failed to delete task');

export function getProblem(id) {
  if (MOCK_TASKS) return mockGetProblem(id);
  return call(
    async () => toProblem((await http.get(`/tasks/${id}`)).data),
    'Failed to load the problem'
  );
}

export function submitSolution({ taskId, language, code }) {
  if (MOCK_TASKS) return mockSubmit({ taskId, language, code });
  return call(
    async () => toResult((await http.post('/submissions/', { task_id: taskId, language, code })).data),
    'Server error. Solution was not submitted'
  );
}

// История группового чата (GET /chat/messages): последние сообщения от старых к новым.
// Новые сообщения приходят по WebSocket (см. hooks/useChatSocket.js). В режиме заглушек истории нет.
export function getChatHistory({ limit = 50, beforeId } = {}) {
  if (MOCK_AUTH) return Promise.resolve([]);
  return call(
    async () => (await http.get('/chat/messages', { params: { limit, before_id: beforeId } })).data,
    'Failed to load the chat history'
  );
}

const LANGUAGE_PREFERENCE_URL = '/preferences/language';

export async function getLanguagePreference() {
  if (USE_MOCK) return { language: localStorage.getItem('clowncode.lang') || 'en' };
  return call(async () => (await http.get(LANGUAGE_PREFERENCE_URL, { withCredentials: true })).data,
    'Failed to load the language');
}

export async function saveLanguagePreference(language) {
  if (USE_MOCK) {
    localStorage.setItem('clowncode.lang', language);
    return { language };
  }
  return call(async () => (await http.put(LANGUAGE_PREFERENCE_URL, { language }, { withCredentials: true })).data,
    'Failed to save the language');
}

export function searchTasks(params, signal) {
  if (MOCK_TASKS) {
    return mockGetTasks().then((tasks) => {
      const { q, topic, author_id, date_from, date_to, sort, limit, skip } = params;
      const words = q?.toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu) ?? [];
      const matches = tasks.filter((task) => {
        if (author_id || date_from || date_to || (topic && topic !== task.topic)) return false;
        const content = `${task.title} ${task.topic}`.toLocaleLowerCase().match(/[\p{L}\p{N}]+/gu);
        return words.every((word) => content.includes(word));
      });
      if (sort === 'title') matches.sort((a, b) => a.title.localeCompare(b.title));
      return { items: matches.slice(skip, skip + limit), total: matches.length };
    });
  }
  return call(async () => (await http.get('/tasks/search', { params, signal })).data,
    'Failed to search tasks');
}

export const updateUsername = (id, username) => call(async () =>
  (await http.put(`/users/${id}`, { username })).data, 'Could not save the username');
