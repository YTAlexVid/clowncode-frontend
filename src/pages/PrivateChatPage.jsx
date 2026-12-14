import { useLanguage } from '../i18n/LanguageProvider';
import { useCallback, useEffect, useState } from 'react';
import { getCurrentUser, getDialogs, getPrivateMessages, getUsers, markDialogRead } from '../api/client';
import Header from '../components/Header';
import Avatar from '../components/chat/Avatar';
import useChatSocket from '../hooks/useChatSocket';
import './PrivateChatPage.scss';

const CONNECTION = { connecting: "Connecting", reconnecting: "Reconnecting", unauthorized: "Offline", mock: "Offline", closed: "Offline" };

export default function PrivateChatPage() {
  const { t: translate } = useLanguage();
  const [me, setMe] = useState(null);
  const [users, setUsers] = useState([]);
  const [dialogs, setDialogs] = useState([]);
  const [selected, setSelected] = useState('');
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [online, setOnline] = useState([]);
  const refresh = useCallback(() => {
    getDialogs().then(setDialogs).catch((e) => setError(e.message));
    if (selected) getPrivateMessages(selected).then(setMessages).catch((e) => setError(e.message));
  }, [selected]);
  const onEvent = useCallback((event) => {
    if (event.type === 'presence') setOnline(event.users.map((u) => u.user_id));
    if (event.type === 'user_joined') setOnline((prev) => prev.includes(event.user_id) ? prev : [...prev, event.user_id]);
    if (event.type === 'user_left') setOnline((prev) => prev.filter((id) => id !== event.user_id));
    if (event.type === 'private_message' && selected && event.sender_id === Number(selected)) {
      markDialogRead(selected).then(refresh).catch((e) => setError(e.message));
      return;
    }
    if (['private_message', 'ack'].includes(event.type)) refresh();
    if (event.type === 'error') setError(event.detail);
  }, [refresh, selected]);
  const { status, sendPrivate } = useChatSocket(onEvent);
  useEffect(() => { getCurrentUser().then(setMe).catch((e) => setError(e.message)); getUsers().then(setUsers).catch((e) => setError(e.message)); }, []);
  useEffect(() => { if (status === 'open') refresh(); }, [status, refresh]);
  useEffect(() => { if (selected) markDialogRead(selected).then(refresh).catch((e) => setError(e.message)); }, [selected, refresh]);
  const submit = (event) => {
    event.preventDefault();
    if (!text.trim() || !selected) return;
    if (sendPrivate(Number(selected), text.trim())) setText('');
    else setError('Chat is not connected.');
  };
  const activeUser = users.find((u) => u.id === Number(selected));
  const visibleUsers = users.filter((u) => u.id !== me?.id && u.username.toLowerCase().includes(search.toLowerCase()));
  return <><Header /><main className="container private-chat">
    <h1>{selected ? `${translate("Messages")} / ${activeUser?.username || translate("Conversation")}` : translate("Messages")}</h1>
    <p className="private-chat__subtitle">{translate(selected ? "Private conversation" : "Choose a conversation to continue")}</p>
    {status !== 'open' && <p className="private-chat__status">{translate("Connection: {status}", { status: translate(CONNECTION[status] || status) })}</p>}{error && <p role="alert">{translate(error)}</p>}
    {!selected ? <section className="private-chat__card">
      <label className="private-chat__search">{translate("Search users")}<input value={search} onChange={(event) => setSearch(event.target.value)} placeholder={translate("Find a user")} /></label>
      <ul className="private-chat__dialogs">{visibleUsers.map((user) => {
        const dialog = dialogs.find((item) => item.user_id === user.id);
        return <li key={user.id}><button type="button" onClick={() => setSelected(String(user.id))}>
          <Avatar name={user.username} src={user.avatar_url} size={36} />
          <span className="private-chat__person"><strong>{user.username}</strong><small>{online.includes(user.id) ? translate("Online") : translate("Offline")}</small></span>
          <span className="private-chat__preview">{dialog?.last_message?.text || translate("Start a conversation")}</span>
          {dialog?.unread > 0 && <span className="private-chat__unread">{translate("Unread: {count}", { count: dialog.unread })}</span>}
        </button></li>;
      })}</ul>
    </section> : <section className="private-chat__card private-chat__conversation">
      <button className="private-chat__back" type="button" onClick={() => { setSelected(''); setMessages([]); }}>{translate("← All conversations")}</button>
      <div className="private-chat__recipient"><Avatar name={activeUser?.username} src={activeUser?.avatar_url} size={36} /><span><strong>{activeUser?.username}</strong><small>{online.includes(Number(selected)) ? translate("Online") : translate("Offline")}</small></span></div>
      <ul className="private-chat__messages">{messages.map((message) => <li key={message.id} className={message.sender_id === me?.id ? 'is-own' : ''}>
        <small>{message.sender_id === me?.id ? translate("You") : activeUser?.username}</small><p>{message.text}</p>
      </li>)}</ul>
      <form onSubmit={submit}><label htmlFor="private-text">{translate("Write a message")}</label><div><input id="private-text" value={text} maxLength={1000} onChange={(e) => setText(e.target.value)} placeholder={translate("Write a message...")} /><button className="btn btn--primary" disabled={status !== 'open'} type="submit">{translate("Send")}</button></div></form>
    </section>}
  </main></>;
}
