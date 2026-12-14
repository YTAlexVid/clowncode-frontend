import { useLanguage } from '../i18n/LanguageProvider';
import { useCallback, useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { getChatHistory, getCurrentUser, getUsers } from '../api/client';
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
  const { t: translate } = useLanguage();
  const [me, setMe] = useState(null);
  const [messages, setMessages] = useState([]);
  const [online, setOnline] = useState([]);
  const [avatars, setAvatars] = useState({});
  const [error, setError] = useState('');
  const [unread, setUnread] = useState(false);
  const systemId = useRef(1);
  const listRef = useRef(null);
  const stickToBottom = useRef(true);

  const addSystem = useCallback((text, values) => {
    setMessages((prev) => [...prev, { id: `system-${systemId.current++}`, type: 'system', text, values }]);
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
          addSystem("{name} joined the chat", { name: event.username });
          break;
        case 'user_left':
          setOnline((prev) => prev.filter((u) => u.user_id !== event.user_id));
          addSystem("{name} left the chat", { name: event.username });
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
    getUsers().then((users) => { if (alive) setAvatars(Object.fromEntries(users.map((u) => [u.username, u.avatar_url]))); }).catch(() => {});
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

  // Автоскролл: если пользователь внизу ленты или сам написал сообщение, лента прокручивается к новому.
  // Если он читает старые сообщения, лента остается на месте и показывается кнопка «New messages».
  useEffect(() => {
    const list = listRef.current;
    const last = messages[messages.length - 1];
    if (!list || !last) return;
    if (stickToBottom.current || (last.type !== 'system' && isOwn(last))) {
      list.scrollTop = list.scrollHeight;
      setUnread(false);
    } else if (last.type !== 'system') {
      setUnread(true);
    }
  }, [messages]); // eslint-disable-line react-hooks/exhaustive-deps

  const handleScroll = () => {
    const list = listRef.current;
    stickToBottom.current = list.scrollHeight - list.scrollTop - list.clientHeight < 80;
    if (stickToBottom.current) setUnread(false);
  };

  const scrollToBottom = () => {
    const list = listRef.current;
    list.scrollTop = list.scrollHeight;
    stickToBottom.current = true;
    setUnread(false);
  };

  const handleSend = (text) => {
    setError('');
    if (!send(text)) setError('Not connected to the chat. The message was not sent.');
  };

  return (
    <>
      <Header />
      <main className="container chat">
        <div className="chat__head">
          <h1>{translate("Support chat")}</h1>
          <p>{translate("Group chat for all users who are online")}</p>
        </div>

        {STATUS_TEXT[status] && <p className={`chat__status chat__status--${status}`}>{translate(STATUS_TEXT[status])}</p>}
        {status === 'unauthorized' && (
          <Alert>
            {translate("Your session has expired.")} <Link to="/">{translate("Sign in again")}</Link>
          </Alert>
        )}
        {error && <Alert onClose={() => setError('')}>{translate(error)}</Alert>}

        <div className="chat__layout">
          <section className="chat__panel">
            <div className="chat__messages" aria-live="polite" ref={listRef} onScroll={handleScroll}>
              <MessageList messages={messages.map((m) => ({ ...m, avatar_url: avatars[m.username] }))} isOwn={isOwn} />
            </div>
            {unread && (
              <button type="button" className="chat__new" onClick={scrollToBottom}>
                {translate("New messages ↓")}
              </button>
            )}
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
