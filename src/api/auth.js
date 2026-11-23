// Хранение JWT. «Remember me» включено - токен в localStorage (переживает закрытие вкладки),
// выключено - в sessionStorage (живет до закрытия вкладки).
const KEY = 'token';

export const getToken = () => localStorage.getItem(KEY) || sessionStorage.getItem(KEY);

// This claim controls presentation only; the backend remains responsible for authorization.
export function getRole() {
  try {
    const payload = getToken().split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const role = JSON.parse(atob(payload)).role;
    return role === 'admin' ? 'admin' : 'user';
  } catch {
    return 'user';
  }
}

export function saveToken(token, remember = true) {
  clearToken();
  (remember ? localStorage : sessionStorage).setItem(KEY, token);
}

export function clearToken() {
  localStorage.removeItem(KEY);
  sessionStorage.removeItem(KEY);
}
