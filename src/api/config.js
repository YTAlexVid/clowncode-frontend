// Настройки подключения к backend. Значения берутся из .env (см. .env.example).
const flag = (name, fallback) => {
  const value = import.meta.env[name];
  return value === undefined ? fallback : value !== 'false';
};

// Общий переключатель: true - всё на заглушках, backend не нужен
export const USE_MOCK = flag('VITE_USE_MOCK', true);
// Можно включать заглушки отдельно: авторизация через реальный сервер,
// а каталог задач и отправка решений пока на заглушках (/tasks и /submissions на backend в разработке)
export const MOCK_AUTH = flag('VITE_MOCK_AUTH', USE_MOCK);
export const MOCK_TASKS = flag('VITE_MOCK_TASKS', USE_MOCK);

export const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:8000';
export const API_TIMEOUT = Number(import.meta.env.VITE_API_TIMEOUT) || 8000;
