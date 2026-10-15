// Хранение JWT. «Remember me» включено - токен в localStorage (переживает закрытие вкладки),
// выключено - в sessionStorage (живет до закрытия вкладки).
const KEY = 'token';

export const getToken = () => localStorage.getItem(KEY) || sessionStorage.getItem(KEY);

export function saveToken(token, remember = true) {
  clearToken();
  (remember ? localStorage : sessionStorage).setItem(KEY, token);
}

export function clearToken() {
  localStorage.removeItem(KEY);
  sessionStorage.removeItem(KEY);
}
