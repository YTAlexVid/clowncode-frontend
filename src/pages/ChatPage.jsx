import { useEffect, useRef, useState } from 'react';
import { getCurrentUser } from '../api/client';
import Header from '../components/Header';
import MessageInput from '../components/chat/MessageInput';
import MessageList from '../components/chat/MessageList';
import './ChatPage.scss';

// Страница группового чата. Пока сообщения хранятся только в состоянии страницы:
// WebSocket подключается в FE-007.8, отправка и получение через сервер - в FE-007.9.
export default function ChatPage() {
  const [me, setMe] = useState(null);
  const [messages, setMessages] = useState([]);
  const nextId = useRef(1);

  useEffect(() => {
    let alive = true;
    getCurrentUser()
      .then((user) => alive && setMe(user))
      .catch(() => {});
    return () => {
      alive = false;
    };
  }, []);

  const isOwn = (message) => message.username === me?.username;

  const handleSend = (text) => {
    const message = {
      id: nextId.current++,
      username: me?.username || 'me',
      text,
      created_at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, message]);
  };

  return (
    <>
      <Header />
      <main className="container chat">
        <div className="chat__head">
          <h1>Support chat</h1>
          <p>Group chat for all users who are online</p>
        </div>

        <div className="chat__layout">
          <section className="chat__panel">
            <div className="chat__messages" aria-live="polite">
              <MessageList messages={messages} isOwn={isOwn} />
            </div>
            <MessageInput onSend={handleSend} />
          </section>

          <aside className="chat__online">
            <h2>Online</h2>
            <p className="chat__empty">Нет данных</p>
          </aside>
        </div>
      </main>
    </>
  );
}
