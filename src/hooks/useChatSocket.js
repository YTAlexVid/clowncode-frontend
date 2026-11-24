import { useCallback, useEffect, useRef, useState } from 'react';
import { getToken } from '../api/auth';
import { buildChatUrl, CLOSE_UNAUTHORIZED } from '../api/chatSocket';
import { MOCK_AUTH } from '../api/config';
import { log } from '../logger';

const RECONNECT_BASE_MS = 1000;
const RECONNECT_MAX_MS = 15000;

// Подключение к WebSocket-чату. onEvent вызывается для каждого кадра сервера
// (presence, user_joined, user_left, message, error), send отправляет сообщение.
// status: connecting | open | reconnecting | unauthorized | mock
//  - при обрыве связи подключение восстанавливается с нарастающей паузой (1, 2, 4, ... 15 с);
//  - после кода 4401 (токен неверный или просрочен) повторные попытки не делаются;
//  - в режиме заглушек (VITE_MOCK_AUTH=true) сервера нет, подключение не создается.
export default function useChatSocket(onEvent) {
  const [status, setStatus] = useState(MOCK_AUTH ? 'mock' : 'connecting');
  const socketRef = useRef(null);
  const handlerRef = useRef(onEvent);
  handlerRef.current = onEvent;

  useEffect(() => {
    if (MOCK_AUTH) return undefined;

    let cancelled = false;
    let timer = null;
    let attempt = 0;

    const connect = () => {
      const token = getToken();
      if (!token) {
        setStatus('unauthorized');
        return;
      }
      setStatus(attempt === 0 ? 'connecting' : 'reconnecting');
      const socket = new WebSocket(buildChatUrl(token));
      socketRef.current = socket;

      socket.onopen = () => {
        attempt = 0;
        setStatus('open');
      };
      socket.onmessage = (event) => {
        try {
          handlerRef.current?.(JSON.parse(event.data));
        } catch {
          // кадр не JSON: пропускаем
        }
      };
      socket.onclose = (event) => {
        if (socketRef.current === socket) socketRef.current = null;
        if (cancelled) return;
        if (event.code === CLOSE_UNAUTHORIZED) {
          log('warning', 'Chat connection unauthorized');
          setStatus('unauthorized');
          return;
        }
        attempt += 1;
        log('warning', 'Chat connection lost');
        setStatus('reconnecting');
        timer = setTimeout(connect, Math.min(RECONNECT_BASE_MS * 2 ** (attempt - 1), RECONNECT_MAX_MS));
      };
    };

    connect();
    return () => {
      cancelled = true;
      clearTimeout(timer);
      socketRef.current?.close();
    };
  }, []);

  // Возвращает true, если сообщение ушло в сокет
  const send = useCallback((text) => {
    const socket = socketRef.current;
    if (!socket || socket.readyState !== WebSocket.OPEN) return false;
    socket.send(JSON.stringify({ type: 'message', text }));
    return true;
  }, []);

  const sendPrivate = useCallback((recipientId, text) => {
    const socket = socketRef.current;
    if (!socket || socket.readyState !== WebSocket.OPEN) return false;
    socket.send(JSON.stringify({ type: 'private_message', recipient_id: recipientId, text }));
    return true;
  }, []);

  return { status, send, sendPrivate };
}
