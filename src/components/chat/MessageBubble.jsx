import Avatar from './Avatar';
import './chat.scss';

export function formatTime(iso) {
  if (!iso) return '';
  const date = new Date(iso);
  return Number.isNaN(date.getTime()) ? '' : date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

// Пузырь сообщения: свои справа (фиолетовые), чужие слева с аватаром и именем
export default function MessageBubble({ message, own }) {
  return (
    <div className={`bubble${own ? ' bubble--own' : ''}`}>
      {!own && <Avatar name={message.username} src={message.avatar_url} />}
      <div className="bubble__body">
        {!own && <span className="bubble__author">{message.username}</span>}
        <p className="bubble__text">{message.text}</p>
        <time className="bubble__time">{formatTime(message.created_at)}</time>
      </div>
    </div>
  );
}
