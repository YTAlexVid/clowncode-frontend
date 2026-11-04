import { useState } from 'react';
import './chat.scss';

export const MAX_LENGTH = 1000;

// Поле ввода: Enter отправляет, счетчик символов появляется при приближении к лимиту
export default function MessageInput({ onSend, disabled = false }) {
  const [text, setText] = useState('');
  const trimmed = text.trim();

  const submit = (e) => {
    e.preventDefault();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setText('');
  };

  return (
    <form className="chat__form" onSubmit={submit}>
      <div className="chat__field">
        <input
          className="chat__input"
          type="text"
          placeholder="Введите ваше сообщение..."
          value={text}
          maxLength={MAX_LENGTH}
          disabled={disabled}
          onChange={(e) => setText(e.target.value)}
          aria-label="Message"
        />
        {text.length > MAX_LENGTH - 100 && (
          <span className="chat__counter">
            {text.length}/{MAX_LENGTH}
          </span>
        )}
      </div>
      <button type="submit" className="btn btn--primary" disabled={disabled || !trimmed}>
        Send
      </button>
    </form>
  );
}
