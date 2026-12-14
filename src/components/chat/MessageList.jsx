import { useLanguage } from '../../i18n/LanguageProvider';
import MessageBubble from './MessageBubble';
import SystemMessage from './SystemMessage';
import './chat.scss';

// Лента сообщений. isOwn - функция, которая определяет, что сообщение написал текущий пользователь.
// Элементы с type: 'system' рисуются как системные уведомления по центру.
export default function MessageList({ messages, isOwn }) {
  const { t: translate } = useLanguage();
  if (messages.length === 0) {
    return <p className="chat__empty">{translate("No messages yet. Write the first one!")}</p>;
  }
  return (
    <>
      {messages.map((message) =>
        message.type === 'system' ? (
          <SystemMessage key={message.id} text={translate(message.text, message.values)} />
        ) : (
          <MessageBubble key={message.id} message={message} own={isOwn(message)} />
        )
      )}
    </>
  );
}
