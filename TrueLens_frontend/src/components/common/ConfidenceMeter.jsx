import './ConfidenceMeter.css';

export default function ConfidenceMeter({ value, label = 'Model Confidence' }) {
  const clamped = Math.min(100, Math.max(0, value));
  const circumference = 2 * Math.PI * 40;
  const offset = circumference - (clamped / 100) * circumference;

  return (
    <div className="confidence-meter" role="img" aria-label={`${label}: ${clamped.toFixed(1)}%`}>
      <div className="confidence-meter__svg-wrapper">
        <svg className="confidence-meter__svg" viewBox="0 0 100 100" aria-hidden="true">
          <circle
            cx="50" cy="50" r="40"
            fill="none"
            stroke="var(--border)"
            strokeWidth="5"
          />
          <circle
            cx="50" cy="50" r="40"
            fill="none"
            stroke="var(--cerulean)"
            strokeWidth="5"
            strokeLinecap="round"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
            className="confidence-meter__arc"
          />
        </svg>
        <div className="confidence-meter__value">
          <span className="confidence-meter__number">{clamped.toFixed(0)}</span>
          <span className="confidence-meter__percent">%</span>
        </div>
      </div>
      <p className="confidence-meter__label">{label}</p>
    </div>
  );
}
