import './feedback.scss';

// Карточка в центре экрана: ошибка загрузки или пустой результат
export default function ErrorState({ title, text, actionLabel, onAction, tone = 'error' }) {
  return (
    <div className={`error-state error-state--${tone}`}>
      <span className="error-state__icon" aria-hidden="true">{tone === 'error' ? '!' : '∅'}</span>
      <h3 className="error-state__title">{title}</h3>
      {text && <p className="error-state__text">{text}</p>}
      {actionLabel && (
        <button type="button" className="btn btn--primary" onClick={onAction}>
          {actionLabel}
        </button>
      )}
    </div>
  );
}
