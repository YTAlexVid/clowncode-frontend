import './chat.scss';

// Системное сообщение по центру ленты: «ann joined the chat»
export default function SystemMessage({ text }) {
  return (
    <div className="system-message" role="status">
      <span>{text}</span>
    </div>
  );
}
