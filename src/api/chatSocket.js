import { API_URL } from './config';

// Код закрытия, которым backend отклоняет подключение без токена или с просроченным токеном
export const CLOSE_UNAUTHORIZED = 4401;

// http://host:8000 -> ws://host:8000/ws/chat?token=..., https -> wss.
// Браузерный WebSocket не умеет задавать заголовки, поэтому JWT передается в query.
export function buildChatUrl(token) {
  const base = API_URL.replace(/^http/, 'ws').replace(/\/+$/, '');
  return `${base}/ws/chat?token=${encodeURIComponent(token)}`;
}
