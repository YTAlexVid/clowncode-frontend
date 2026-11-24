import { API_URL, MOCK_AUTH, MOCK_TASKS } from './api/config';

const MAX_BUFFER = 50;
let buffer = [];
let sending = false;

export async function flushLogs() {
  if (sending || !buffer.length || (MOCK_AUTH && MOCK_TASKS)) return;
  sending = true;
  const entries = buffer.splice(0, 20);
  try {
    const response = await fetch(`${API_URL.replace(/\/$/, '')}/client-logs`, {
      method: 'POST', headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ entries }),
    });
    if (!response.ok) throw new Error('Log delivery failed');
  } catch {
    buffer = [...entries, ...buffer].slice(-MAX_BUFFER);
  } finally {
    sending = false;
  }
}

export function log(level, message) {
  buffer.push({ level, message: String(message).slice(0, 2000), page: window.location.pathname.slice(0, 500), time: new Date().toISOString() });
  if (buffer.length > MAX_BUFFER) buffer.shift();
  void flushLogs();
}

export function installGlobalErrorLogging() {
  window.addEventListener('error', () => log('error', 'Unhandled client error'));
  window.addEventListener('unhandledrejection', () => log('error', 'Unhandled promise rejection'));
  window.setInterval(() => { void flushLogs(); }, 10000);
}
