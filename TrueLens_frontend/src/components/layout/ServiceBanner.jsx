import { AlertTriangle, RefreshCw } from 'lucide-react';
import './ServiceBanner.css';

export default function ServiceBanner({ status, onRetry }) {
  if (status === 'connected') return null;

  return (
    <div className={`service-banner service-banner--${status}`} role="alert">
      <div className="service-banner__inner">
        <AlertTriangle size={16} aria-hidden="true" />
        <span className="service-banner__text">
          {status === 'connecting'
            ? 'Connecting to analysis service…'
            : 'Analysis service offline — media analysis is unavailable.'}
        </span>
        {status === 'unavailable' && onRetry && (
          <button className="service-banner__retry" onClick={onRetry}>
            <RefreshCw size={14} />
            Retry
          </button>
        )}
      </div>
    </div>
  );
}
