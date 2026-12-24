import './ThreatBadge.css';

const config = {
  LOW: { label: 'Low Threat', className: 'threat--low' },
  UNKNOWN: { label: 'Unknown', className: 'threat--unknown' },
  MEDIUM: { label: 'Medium Threat', className: 'threat--medium' },
  HIGH: { label: 'High Threat', className: 'threat--high' },
};

export default function ThreatBadge({ level }) {
  const c = config[level] || config.UNKNOWN;
  return (
    <span className={`threat-badge ${c.className}`}>
      {c.label}
    </span>
  );
}
