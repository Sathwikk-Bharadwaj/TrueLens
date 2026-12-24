import { ShieldCheck, ShieldAlert, HelpCircle } from 'lucide-react';
import './VerdictBadge.css';

const config = {
  AUTHENTIC: {
    label: 'Authentic',
    icon: ShieldCheck,
    className: 'verdict--authentic',
  },
  INCONCLUSIVE: {
    label: 'Inconclusive',
    icon: HelpCircle,
    className: 'verdict--inconclusive',
    subtitle: 'Not enough evidence either way',
  },
  DEEPFAKE: {
    label: 'Deepfake',
    icon: ShieldAlert,
    className: 'verdict--deepfake',
  },
};

export default function VerdictBadge({ verdict, size = 'md' }) {
  const c = config[verdict] || config.INCONCLUSIVE;
  const Icon = c.icon;

  return (
    <div className={`verdict-badge ${c.className} verdict-badge--${size}`} role="status">
      <Icon className="verdict-badge__icon" aria-hidden="true" />
      <div className="verdict-badge__text">
        <span className="verdict-badge__label">{c.label}</span>
        {c.subtitle && <span className="verdict-badge__subtitle">{c.subtitle}</span>}
      </div>
    </div>
  );
}
