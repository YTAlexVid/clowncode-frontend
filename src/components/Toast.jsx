import './feedback.scss';

// Всплывающее уведомление в правом верхнем углу (ошибки сервера)
export default function Toast({ message, actionLabel, onAction, onClose }) {
  return (
    <div className="toast" role="alert">
      <span className="alert__icon" aria-hidden="true">!</span>
      <span className="toast__text">{message}</span>
      {actionLabel && (
        <button type="button" className="toast__action" onClick={onAction}>
          {actionLabel}
        </button>
      )}
      <button type="button" className="alert__close" onClick={onClose} aria-label="Close">
        ×
      </button>
    </div>
  );
}
