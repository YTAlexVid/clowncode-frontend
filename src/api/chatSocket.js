import { API_URL } from './config';

// Код закрытия, которым backend отклоняет подключение без токена или с просроченным токеном
export const CLOSE_UNAUTHORIZED = 4401;

// http://host:8000 -> ws://host:8000/ws/chat?token=..., https -> wss.
// Браузерный WebSocket не умеет задавать заголовки, поэтому JWT передается в query.
// Относительный адрес (/api, как в Docker-образе) строится от адреса страницы: ws://host/api/ws/chat.
export function buildChatUrl(token) {
  const base = API_URL.startsWith('/')
    ? `${window.location.protocol === 'https:' ? 'wss' : 'ws'}://${window.location.host}${API_URL.replace(/\/+$/, '')}`
    : API_URL.replace(/^http/, 'ws').replace(/\/+$/, '');
  return `${base}/ws/chat?token=${encodeURIComponent(token)}`;
}
