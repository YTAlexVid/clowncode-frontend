import { useLanguage } from '../../i18n/LanguageProvider';
import Avatar from './Avatar';
import './chat.scss';

// Панель «Online»: список пользователей с зеленой точкой и счетчиком
export default function OnlineList({ users, currentUsername }) {
  const { t: translate } = useLanguage();
  return (
    <>
      <h2>
        {translate("Online")} <span className="online__count">{users.length}</span>
      </h2>
      {users.length === 0 ? (
        <p className="chat__empty">{translate("Nobody is online")}</p>
      ) : (
        <ul className="online__list">
          {users.map((user) => (
            <li key={user.user_id ?? user.username} className="online__item">
              <span className="online__avatar">
                <Avatar name={user.username} size={28} />
                <span className="online__dot" />
              </span>
              <span className="online__name">
                {user.username}
                {user.username === currentUsername && <small> {translate("(you)")}</small>}
              </span>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
