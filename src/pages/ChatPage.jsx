import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getChatHistory, getCurrentUser } from '../api/client';
import Alert from '../components/Alert';
import Header from '../components/Header';
import MessageInput from '../components/chat/MessageInput';
import MessageList from '../components/chat/MessageList';
import OnlineList from '../components/chat/OnlineList';
import useChatSocket from '../hooks/useChatSocket';
import './ChatPage.scss';

const STATUS_TEXT = {
  connecting: 'Connecting to the chat…',
  reconnecting: 'Connection lost. Reconnecting…',
  mock: 'Chat needs a real backend: set VITE_USE_MOCK=false in .env',
};

// Добавляет в ленту сообщения, которых там еще нет (по id). Если сообщений чата еще не было,
// история ставится перед ними, иначе дописывается в конец (пропущенное при обрыве связи).
function mergeHistory(prev, history) {
  const known = new Set(prev.map((m) => m.id));
  const fresh = history.filter((m) => !known.has(m.id));
  if (fresh.length === 0) return prev;
  const hasChat = prev.some((m) => m.type !== 'system');
  return hasChat ? [...prev, ...fresh] : [...fresh, ...prev];
}

// Страница группового чата: история по HTTP, новые сообщения, список online и системные события по WebSocket.
export default function ChatPage() {
  const [me, setMe] = useState(null);
  const [messages, setMessages] = useState([]);
  const [online, setOnline] = useState([]);
  const [error, setError] = useState('');
  const systemId = useRef(1);

  const addSystem = useCallback((text) => {
    setMessages((prev) => [...prev, { id: `system-${systemId.current++}`, type: 'system', text }]);
  }, []);

  const handleEvent = useCallback(
    (event) => {
      switch (event.type) {
        case 'presence':
          setOnline(event.users);
          break;
        case 'user_joined':
          setOnline((prev) =>
            prev.some((u) => u.user_id === event.user_id)
              ? prev
              : [...prev, { user_id: event.user_id, username: event.username }]
          );
          addSystem(`${event.username} joined the chat`);
          break;
        case 'user_left':
          setOnline((prev) => prev.filter((u) => u.user_id !== event.user_id));
          addSystem(`${event.username} left the chat`);
          break;
        case 'message':
          setMessages((prev) => (prev.some((m) => m.id === event.id) ? prev : [...prev, event]));
          break;
        case 'error':
          setError(event.detail);
          break;
        default:
          break;
      }
    },
    [addSystem]
  );

  const { status, send } = useChatSocket(handleEvent);

  useEffect(() => {
    let alive = true;
    getCurrentUser()
      .then((user) => alive && setMe(user))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  // История загружается при каждом (пере)подключении: так не теряются сообщения, пришедшие во время обрыва
  useEffect(() => {
    if (status !== 'open') return undefined;
    let alive = true;
    getChatHistory()
      .then((history) => alive && setMessages((prev) => mergeHistory(prev, history)))
      .catch((err) => alive && setError(err.message));
    return () => {
      alive = false;
    };
  }, [status]);

  const isOwn = (message) => message.username === me?.username;

  const handleSend = (text) => {
    setError('');
    if (!send(text)) setError('Not connected to the chat. The message was not sent.');
  };

  return (
    <>
      <Header />
      <main className="container chat">
        <div className="chat__head">
          <h1>Support chat</h1>
          <p>Group chat for all users who are online</p>
        </div>

        {STATUS_TEXT[status] && <p className={`chat__status chat__status--${status}`}>{STATUS_TEXT[status]}</p>}
        {status === 'unauthorized' && (
          <Alert>
            Your session has expired. <Link to="/">Sign in again</Link>
          </Alert>
        )}
        {error && <Alert onClose={() => setError('')}>{error}</Alert>}

        <div className="chat__layout">
          <section className="chat__panel">
            <div className="chat__messages" aria-live="polite">
              <MessageList messages={messages} isOwn={isOwn} />
            </div>
            <MessageInput onSend={handleSend} disabled={status !== 'open'} />
          </section>

          <aside className="chat__online">
            <OnlineList users={online} currentUsername={me?.username} />
          </aside>
        </div>
      </main>
    </>
  );
}
