import Header from '../components/Header';
import './ChatPage.scss';

// Каркас страницы группового чата. Подключение к WebSocket добавляется в FE-007.8,
// отправка и получение сообщений - в FE-007.9.
export default function ChatPage() {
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
              <p className="chat__empty">No messages yet</p>
            </div>
            <form className="chat__form" onSubmit={(e) => e.preventDefault()}>
              <input
                className="chat__input"
                type="text"
                placeholder="Введите ваше сообщение..."
                maxLength={1000}
                disabled
              />
              <button type="submit" className="btn btn--primary" disabled>
                Send
              </button>
            </form>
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
