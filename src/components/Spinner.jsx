import './feedback.scss';

export default function Spinner({ label }) {
  return (
    <div className="spinner" role="status">
      <span className="spinner__circle" />
      {label && <span className="spinner__label">{label}</span>}
    </div>
  );
}
