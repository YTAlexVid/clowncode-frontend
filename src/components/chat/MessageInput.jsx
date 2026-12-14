import { useLanguage } from '../../i18n/LanguageProvider';
import { useState } from 'react';
import './chat.scss';

export const MAX_LENGTH = 1000;

// Поле ввода: Enter отправляет, счетчик символов появляется при приближении к лимиту
export default function MessageInput({ onSend, disabled = false }) {
  const { t: translate } = useLanguage();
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
          placeholder={translate("Write a message...")}
          value={text}
          maxLength={MAX_LENGTH}
          disabled={disabled}
          onChange={(e) => setText(e.target.value)}
          aria-label={translate("Message")}
        />
        {text.length > MAX_LENGTH - 100 && (
          <span className="chat__counter">
            {text.length}/{MAX_LENGTH}
          </span>
        )}
      </div>
      <button type="submit" className="btn btn--primary" disabled={disabled || !trimmed}>
        {translate("Send")}
      </button>
    </form>
  );
}
