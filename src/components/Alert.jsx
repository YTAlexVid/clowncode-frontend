import './feedback.scss';

// Баннер с сообщением об ошибке (например, неверный логин/пароль)
export default function Alert({ children, onClose, variant = 'error' }) {
  return (
    <div className={`alert alert--${variant}`} role="alert">
      <span className="alert__icon" aria-hidden="true">!</span>
      <span className="alert__text">{children}</span>
      {onClose && (
        <button type="button" className="alert__close" onClick={onClose} aria-label="Close">
          ×
        </button>
      )}
    </div>
  );
}
