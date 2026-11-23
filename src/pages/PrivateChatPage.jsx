import { useCallback, useEffect, useState } from 'react';
import { getCurrentUser, getDialogs, getPrivateMessages, getUsers, markDialogRead } from '../api/client';
import Header from '../components/Header';
import useChatSocket from '../hooks/useChatSocket';

export default function PrivateChatPage() {
  const [me, setMe] = useState(null);
  const [users, setUsers] = useState([]);
  const [dialogs, setDialogs] = useState([]);
  const [selected, setSelected] = useState('');
  const [messages, setMessages] = useState([]);
  const [text, setText] = useState('');
  const [error, setError] = useState('');
  const refresh = useCallback(() => {
    getDialogs().then(setDialogs).catch((e) => setError(e.message));
    if (selected) getPrivateMessages(selected).then(setMessages).catch((e) => setError(e.message));
  }, [selected]);
  const onEvent = useCallback((event) => {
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
  return <><Header /><main className="container"><h1>Private messages</h1>
    <p>Connection: {status}</p>{error && <p role="alert">{error}</p>}
    <label>Conversation <select value={selected} onChange={(e) => setSelected(e.target.value)}><option value="">Choose a user</option>
      {users.filter((u) => u.id !== me?.id).map((user) => <option key={user.id} value={user.id}>{user.username}{dialogs.find((d) => d.user_id === user.id)?.unread ? ` (${dialogs.find((d) => d.user_id === user.id).unread} unread)` : ''}</option>)}
    </select></label>
    {selected && <><ul>{messages.map((message) => <li key={message.id}><b>{message.sender_id === me?.id ? 'You' : users.find((u) => u.id === message.sender_id)?.username}:</b> {message.text}</li>)}</ul>
      <form onSubmit={submit}><label htmlFor="private-text">Message</label>{' '}<input id="private-text" value={text} maxLength={1000} onChange={(e) => setText(e.target.value)} />{' '}<button disabled={status !== 'open'} type="submit">Send</button></form></>}
  </main></>;
}
