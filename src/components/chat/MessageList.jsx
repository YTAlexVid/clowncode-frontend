import MessageBubble from './MessageBubble';
import './chat.scss';

// Лента сообщений. own - функция, которая определяет, что сообщение написал текущий пользователь
export default function MessageList({ messages, isOwn }) {
  if (messages.length === 0) {
    return <p className="chat__empty">No messages yet. Write the first one!</p>;
  }
  return (
    <>
      {messages.map((message) => (
        <MessageBubble key={message.id} message={message} own={isOwn(message)} />
      ))}
    </>
  );
}
