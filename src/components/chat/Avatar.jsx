import './chat.scss';

// Цвет аватара зависит от имени: у одного пользователя он всегда одинаковый
const COLORS = ['#6c5ce7', '#0984e3', '#00b894', '#e17055', '#d63031', '#e84393', '#fdcb6e'];

export function colorFor(name = '') {
  let hash = 0;
  for (const ch of name) hash = (hash * 31 + ch.charCodeAt(0)) >>> 0;
  return COLORS[hash % COLORS.length];
}

export default function Avatar({ name, size = 32, src }) {
  const initials = (name || '?').slice(0, 2).toUpperCase();
  return (
    <span
      className="avatar"
      style={{ width: size, height: size, background: colorFor(name), fontSize: Math.round(size * 0.38) }}
      aria-hidden="true"
    >
      {src ? <img src={src} alt="" width={size} height={size} style={{ objectFit: 'cover', borderRadius: '50%' }} /> : initials}
    </span>
  );
}
