import { useCallback, useEffect, useRef, useState } from 'react';
import { getToken } from '../api/auth';
import { buildChatUrl } from '../api/chatSocket';

// Подключение к WebSocket-чату. onEvent вызывается для каждого кадра сервера
// (presence, user_joined, user_left, message, error), send отправляет сообщение.
// status: connecting | open | closed
export default function useChatSocket(onEvent) {
  const [status, setStatus] = useState('connecting');
  const socketRef = useRef(null);
  const handlerRef = useRef(onEvent);
  handlerRef.current = onEvent;

  useEffect(() => {
    const token = getToken();
    if (!token) {
      setStatus('closed');
      return undefined;
    }
    const socket = new WebSocket(buildChatUrl(token));
    socketRef.current = socket;

    socket.onopen = () => setStatus('open');
    socket.onmessage = (event) => {
      try {
        handlerRef.current?.(JSON.parse(event.data));
      } catch {
        // кадр не JSON: пропускаем
      }
    };
    socket.onclose = () => setStatus('closed');

    return () => socket.close();
  }, []);

  // Возвращает true, если сообщение ушло в сокет
  const send = useCallback((text) => {
    const socket = socketRef.current;
    if (!socket || socket.readyState !== WebSocket.OPEN) return false;
    socket.send(JSON.stringify({ type: 'message', text }));
    return true;
  }, []);

  return { status, send };
}
