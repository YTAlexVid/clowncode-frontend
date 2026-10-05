import './feedback.scss';

// Поле формы с подписью и сообщением об ошибке под ним
export default function FormField({ id, label, error, rightSlot, ...inputProps }) {
  return (
    <div className={`field${error ? ' field--error' : ''}`}>
      <label className="field__label" htmlFor={id}>{label}</label>
      <div className="field__control">
        <input
          id={id}
          className="field__input"
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${id}-error` : undefined}
          {...inputProps}
        />
        {rightSlot}
      </div>
      {error && (
        <p className="field__error" id={`${id}-error`}>{error}</p>
      )}
    </div>
  );
}
